/* Bounty's browser boundary. Ledger and product behavior remain in shared Kotlin. */
(() => {
  'use strict';
  const stores = new Set(['snapshots', 'credentials']);
  let database;
  let firebaseModules;
  let firebaseIdentity;
  let identityGeneration = 0;
  let identityCallback;
  let identityTimeout;
  const clearIdentityTimeout = () => {
    if (identityTimeout !== undefined) clearTimeout(identityTimeout);
    identityTimeout = undefined;
  };
  const message = (error, fallback) => error?.message || fallback;
  const storageMessage = (error, read) => {
    if (error?.name === 'QuotaExceededError') return 'Browser storage is full. This change was not saved. Export a backup of the ledger you can still open, free device space, then try again. Do not clear Bounty site data to make room.';
    if (['SecurityError', 'NotAllowedError'].includes(error?.name)) return 'This browser is blocking Bounty storage. Allow site storage and reload, or return to the browser where you saved your ledger. Do not clear existing site data.';
    if (error?.name === 'VersionError') return 'This browser has data from a newer Bounty version. Open the latest app at this same website address. Your stored data has not been changed.';
    return message(error, read ? 'Could not read browser storage. Your stored data has not been changed.' : 'Could not save browser storage. Your existing data has been preserved.');
  };
  const openDatabase = () => {
    if (database) return database;
    // Deferring also catches synchronous IndexedDB access/open errors. Every
    // rejected attempt is evicted so allowing storage can make a retry work.
    const attempt = Promise.resolve().then(() => new Promise((resolve, reject) => {
      if (!globalThis.indexedDB) { reject(new Error('This browser cannot store Bounty data. Use a browser with IndexedDB enabled.')); return; }
      const request = indexedDB.open('io.github.kunal26das.bounty', 1);
      let settled = false;
      const fail = error => { if (!settled) { settled = true; reject(error); } };
      request.onupgradeneeded = () => {
        // A blocked request cannot be cancelled. If it resumes after failure,
        // abort its upgrade rather than opening an unowned connection.
        if (settled) { request.transaction.abort(); return; }
        for (const name of stores) if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name);
      };
      request.onerror = () => fail(request.error || new Error('Bounty storage could not open.'));
      request.onblocked = () => fail(new Error('Close other Bounty tabs, then reload to finish a storage upgrade. Your stored data has not been changed.'));
      request.onsuccess = () => {
        const db = request.result;
        if (settled) { db.close(); return; }
        settled = true;
        const forget = () => { if (database === attempt) database = undefined; };
        db.onversionchange = () => { db.close(); forget(); };
        db.onclose = forget;
        resolve(db);
      };
    }));
    database = attempt;
    void attempt.catch(() => { if (database === attempt) database = undefined; });
    return attempt;
  };
  const validateStore = store => { if (!stores.has(store)) throw new Error('Unknown Bounty storage area.'); };
  const transact = async (store, key, value, remove, read) => {
    validateStore(store);
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      let tx;
      try { tx = db.transaction(store, read ? 'readonly' : 'readwrite'); }
      catch (error) {
        // An unexpectedly closed connection is safe to reopen on the next
        // explicit retry. Never repeat a write automatically.
        if (error?.name === 'InvalidStateError') database = undefined;
        reject(error); return;
      }
      const area = tx.objectStore(store);
      const request = read ? area.get(key) : remove ? area.delete(key) : area.put(value, key);
      let result = null;
      request.onsuccess = () => { result = request.result ?? null; };
      tx.oncomplete = () => resolve(read ? result : null);
      tx.onabort = tx.onerror = () => reject(tx.error || request.error || new Error('Bounty could not save. Your existing data has been preserved.'));
    });
  };
  const notice = text => window.alert(text);
  const shareFallback = async text => {
    try { await navigator.clipboard.writeText(text); notice('Copied to clipboard.'); }
    catch { window.prompt('Copy this text to share it:', text); }
  };
  const loadFirebase = () => firebaseModules ??= Promise.all([
    import('https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js'),
  ]).catch(error => { firebaseModules = undefined; throw error; });
  const identity = async (project, apiKey) => {
    if (firebaseIdentity) return firebaseIdentity;
    const [appSdk, authSdk] = await loadFirebase();
    const app = appSdk.getApps().find(candidate => candidate.name === 'bounty-provider') || appSdk.initializeApp({
      apiKey, authDomain: `${project}.firebaseapp.com`, projectId: project,
    }, 'bounty-provider');
    const auth = authSdk.getAuth(app);
    await authSdk.setPersistence(auth, authSdk.inMemoryPersistence);
    firebaseIdentity = { auth, authSdk };
    return firebaseIdentity;
  };
  const startupFailure = (text, heading = 'Bounty could not open') => {
    const loader = document.getElementById?.('bounty-loading');
    if (loader) {
      loader.setAttribute('role', 'alert');
      loader.querySelector('h1').textContent = heading;
      loader.querySelector('p').textContent = text;
      const retry = loader.querySelector('button');
      if (retry) retry.hidden = false;
    }
    return loader;
  };
  // Kotlin/Wasm needs WebAssembly GC (Chrome and Edge 119, Firefox 120, Safari 18.2 or later). An older browser fails
  // deep inside bounty.js, so check first and explain what to do rather than blaming the connection.
  const browserSupported = (() => {
    try { return !!globalThis.WebAssembly?.validate?.(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 95, 1, 120, 0])); }
    catch { return false; }
  })();
  if (!browserSupported) startupFailure('Update Chrome, Edge, Firefox or Safari to a current version, then reload.', 'This browser can’t run Bounty');
  document.getElementById?.('bounty-reload')?.addEventListener('click', () => location.reload());
  const failedToStart = () => { if (browserSupported) startupFailure('Bounty couldn’t start. Check your connection, then reload.'); };
  window.addEventListener('error', failedToStart);
  window.addEventListener('unhandledrejection', failedToStart);
  // A browser may clear best-effort site data under storage pressure, and Safari after seven days without a visit.
  // After the first saved change, ask to keep it; when the browser declines, say how to keep a copy.
  const storageNoticeKey = 'bounty.storageNotice.dismissedAt';
  let persistenceRequested = false;
  const showStorageNotice = () => {
    try {
      const dismissedAt = Number(globalThis.localStorage?.getItem(storageNoticeKey));
      if (dismissedAt && Date.now() - dismissedAt < 30 * 86_400_000) return;
    } catch { /* Storage blocked: show the notice. */ }
    if (!document.createElement || !document.body || document.getElementById?.('bounty-storage-notice')) return;
    const notice = document.createElement('div');
    notice.id = 'bounty-storage-notice'; notice.setAttribute('role', 'status');
    const text = document.createElement('p');
    text.textContent = 'This browser may clear Bounty’s data when space runs low or after a long break. Keep a copy: You › Your data › Ledger backup.';
    const dismiss = document.createElement('button');
    dismiss.type = 'button'; dismiss.textContent = 'Got it';
    dismiss.addEventListener('click', () => {
      notice.remove();
      try { globalThis.localStorage?.setItem(storageNoticeKey, String(Date.now())); } catch { /* Shown again next visit. */ }
    });
    notice.append(text, dismiss);
    document.body.append(notice);
  };
  // Only a saved ledger is worth a prompt: a Local ledger that records a group or a loan, or saved Cloud data. The
  // first-launch save of an empty Local ledger (its default currency), Demo samples, device settings, receipts (Local
  // and Demo share their key prefix, and the ledger change that refers to a Local receipt asks anyway) and copies kept
  // beside a ledger write never ask by themselves.
  const recordsSomething = value => /"(?:groups|loans)"\s*:\s*\[\s*[^\]\s]/.test(String(value ?? ''));
  const keepsPersonalLedger = (store, key, value, remove) =>
    store === 'snapshots' && !remove &&
      ((key === 'local-ledger-v1' && recordsSomething(value)) || /^cloud-.+-v1$/.test(String(key)));
  const requestPersistentStorage = () => {
    if (persistenceRequested) return;
    persistenceRequested = true;
    const storage = globalThis.navigator?.storage;
    if (!storage?.persist) return;
    void (async () => {
      try { if (await storage.persisted?.() || await storage.persist()) return; }
      catch { /* Treat a failed request like a refusal. */ }
      showStorageNotice();
    })();
  };
  globalThis.bountyBrowser = {
    read(store, key, done, failed) { transact(store, key, null, false, true).then(done, error => failed(storageMessage(error, true))); },
    write(store, key, value, remove, done, failed) {
      transact(store, key, value, remove, false).then(() => {
        if (keepsPersonalLedger(store, key, value, remove)) requestPersistentStorage();
        done();
      }, error => failed(storageMessage(error, false)));
    },
    acquireLock(done, failed) {
      if (!navigator.locks) { failed('Bounty needs browser Web Locks to protect your ledger when multiple tabs are open. Use a current browser over HTTPS or localhost.'); return; }
      Promise.resolve().then(() => navigator.locks.request('io.github.kunal26das.bounty.writer', { mode: 'exclusive', ifAvailable: true }, async lock => {
        if (!lock) { failed('Bounty is already open in another tab. Continue there or close it, then reload this tab.'); return; }
        // Keep the lock for this document's lifetime, including page-cache suspension.
        // The browser releases it when the owning execution context is destroyed.
        const held = new Promise(() => {});
        done();
        await held;
      })).catch(error => failed(message(error, 'Could not protect browser storage.')));
    },
    download(name, mime, encoded) {
      const binary = atob(encoded);
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
      const link = document.createElement('a');
      link.download = name; link.href = url; link.hidden = true;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
    pickFile(accept, done) {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = accept; input.hidden = true;
      let finished = false;
      const finish = (...args) => { if (finished) return; finished = true; input.remove(); done(...args); };
      input.addEventListener('cancel', () => finish(null, null, null, null), { once: true });
      input.addEventListener('change', () => {
        const file = input.files?.[0];
        if (!file) { finish(null, null, null, null); return; }
        if (file.size > 10 * 1024 * 1024) { finish(null, null, null, 'Choose a file smaller than 10 MB.'); return; }
        const reader = new FileReader();
        reader.onerror = () => finish(null, null, null, 'This file could not be read. Try another copy.');
        reader.onload = () => finish(file.name, file.type || null, String(reader.result).split(',')[1], null);
        reader.readAsDataURL(file);
      }, { once: true });
      document.body.append(input); input.click();
    },
    share(title, text) {
      if (navigator.share) navigator.share({ title, text }).catch(error => { if (error.name !== 'AbortError') void shareFallback(text); });
      else void shareFallback(text);
    },
    notify() {
      notice('Browsers can’t schedule a reminder for tomorrow, so none was set.');
    },
    openLink(url) {
      try {
        const parsed = new URL(url, location.href);
        if (!['https:', 'http:', 'mailto:', 'bounty:', 'io.github.kunal26das.bounty:'].includes(parsed.protocol)) throw new Error('Unsupported link.');
        window.open(parsed.href, '_blank', 'noopener,noreferrer');
      } catch { notice('This link could not be opened.'); }
    },
    warmIdentity(project, apiKey) { void identity(project, apiKey).catch(() => {}); },
    googleIdentity(project, apiKey, done) {
      clearIdentityTimeout();
      identityCallback?.(null, null, null, 'cancelled', null);
      const generation = ++identityGeneration;
      identityCallback = done;
      const finish = (...args) => {
        if (generation !== identityGeneration || !identityCallback) return;
        clearIdentityTimeout();
        const callback = identityCallback; identityCallback = undefined; callback(...args);
      };
      // Some embedded browsers never open or settle the OAuth window. Bound
      // this host request without changing native sign-in or the Local ledger.
      identityTimeout = setTimeout(() => {
        if (generation !== identityGeneration || !identityCallback) return;
        clearIdentityTimeout();
        identityGeneration++;
        const callback = identityCallback; identityCallback = undefined;
        if (firebaseIdentity) void firebaseIdentity.authSdk.signOut(firebaseIdentity.auth).catch(() => {});
        callback(null, null, null, 'failure', 'The sign-in window did not finish. Open Bounty in Chrome, Edge or Safari, allow popups, and try again.');
      }, 90_000);
      void (async () => {
        let provider;
        try {
          const { auth, authSdk } = await identity(project, apiKey);
          if (generation !== identityGeneration || !identityCallback) return;
          provider = new authSdk.GoogleAuthProvider();
          provider.setCustomParameters({ prompt: 'select_account' });
          const result = await authSdk.signInWithPopup(auth, provider);
          const credential = authSdk.GoogleAuthProvider.credentialFromResult(result);
          if (generation !== identityGeneration) { await authSdk.signOut(auth); return; }
          if (!credential?.idToken) throw new Error('Google returned no identity token. Please try again.');
          const token = credential.idToken;
          const name = result.user.displayName || null;
          const email = result.user.email || null;
          // Only the common repository owns the durable Firebase session.
          await authSdk.signOut(auth);
          finish(token, name, email, 'success', null);
        } catch (error) {
          if (generation !== identityGeneration) return;
          const cancelled = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(error?.code);
          const friendly = error?.code === 'auth/unauthorized-domain' ? 'Google sign-in is not configured for this website address. Try the published Bounty site.'
            : error?.code === 'auth/operation-not-allowed' ? 'Google sign-in has not been enabled for Bounty yet.'
            : error?.code === 'auth/popup-blocked' ? 'This browser blocked the sign-in window. Open Bounty in Chrome, Edge or Safari, allow popups, and try again.'
            : error?.code === 'auth/network-request-failed' || error instanceof TypeError ? 'Check your internet connection and try signing in again.'
            : error?.code === 'auth/web-storage-unsupported' ? 'Allow this website to store data, then try signing in again.'
            : error?.code === 'auth/operation-not-supported-in-this-environment' ? 'Open Bounty in a current browser over a secure connection to sign in.'
            : message(error, 'Google sign-in could not finish.');
          finish(null, null, null, cancelled ? 'cancelled' : 'failure', cancelled ? null : friendly);
        }
      })();
    },
    cancelIdentity() {
      clearIdentityTimeout();
      identityGeneration++; const callback = identityCallback; identityCallback = undefined;
      callback?.(null, null, null, 'cancelled', null);
      if (firebaseIdentity) void firebaseIdentity.authSdk.signOut(firebaseIdentity.auth).catch(() => {});
    },
    clearIdentity() { this.cancelIdentity(); },
    notice,
    startupFailure,
  };
})();
