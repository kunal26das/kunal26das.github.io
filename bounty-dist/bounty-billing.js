// Web checkout is off: Bounty Pro isn't on sale on the web, and the site loads no billing SDK.
// This bridge stays tested for a later web launch. Turning checkout on needs three things together: web products
// mapped in RevenueCat, `webCheckoutEnabled: true` with a public key in bounty-config.js, and the RevenueCat Web SDK
// bundled with the site (same origin, content-hashed) and exposed as `bountyRevenueCatWebSdk`. Never import it from a
// CDN at runtime. The site ships no copy now, so the notices name none; a later launch records its exact version here
// in the form @revenuecat/purchases-js@<version>/ and restores its MIT notice (scripts/release-support.mjs checks both).
(function (root) {
  "use strict";
  const PRO_OFFERING = "pro_lifetime_yearly";
  function createBridge({ config, loadSdk, openLink }) {
    let sdk, purchases, sdkPromise, currentUser = null, generation = 0, callbackGeneration = 0;
    let queue = Promise.resolve();
    let packages = new Map();
    const configured = () => config.webCheckoutEnabled === true && typeof loadSdk === "function" &&
      typeof config.revenueCatWebKey === "string" && /^(rcb_|strp_|pdl_)/.test(config.revenueCatWebKey);
    const entitlementId = config.revenueCatEntitlement || "pro";
    const result = (status, snapshot, message) => ({ status, snapshot: snapshot || null, message: message || null });
    const enqueue = job => { const pending = queue.then(job); queue = pending.catch(() => {}); return pending; };
    const matches = (uid, token) => currentUser === uid && generation === token && purchases?.getAppUserId() === uid;
    async function initialize(uid, isCurrent) {
      if (!sdkPromise) sdkPromise = loadSdk().catch(error => { sdkPromise = null; throw error; });
      sdk = await sdkPromise;
      if (!isCurrent()) return;
      if (!purchases) purchases = sdk.Purchases.configure({apiKey: config.revenueCatWebKey, appUserId: uid});
      else if (purchases.getAppUserId() !== uid) await purchases.changeUser(uid);
    }
    async function snapshot(uid, token, info, isCurrent) {
      if (!isCurrent() || !matches(uid, token)) throw new Error("request_changed");
      let plans = [];
      try {
        // The 1.1.0 lifetime-and-yearly offering when the dashboard has it, otherwise the current offering.
        const offerings = await purchases.getOfferings();
        const offering = offerings.all?.[PRO_OFFERING] || offerings.current;
        if (!isCurrent() || !matches(uid, token)) throw new Error("request_changed");
        packages = new Map();
        for (const pkg of offering?.availablePackages || []) {
          // Monthly is no longer sold: only the one-time lifetime unlock and yearly are offered.
          const period = pkg.packageType === sdk.PackageType.Lifetime ? "LIFETIME" : pkg.packageType === sdk.PackageType.Annual ? "YEARLY" : null;
          const product = pkg.product;
          const shaped = period === "LIFETIME" ? !product.normalPeriodDuration : product.normalPeriodDuration === "P1Y";
          if (!period || !shaped || plans.some(plan => plan.period === period)) continue;
          const price = product.price;
          if (!price?.formattedPrice || !price.currency) continue;
          packages.set(pkg.identifier, pkg);
          plans.push({id:pkg.identifier,period,title:product.title,localizedPrice:price.formattedPrice,currencyCode:price.currency,productId:product.identifier});
        }
        plans.sort((a, b) => (a.period === "LIFETIME" ? 0 : 1) - (b.period === "LIFETIME" ? 0 : 1));
      } catch (error) {
        if (!isCurrent() || !matches(uid, token)) throw error;
        packages = new Map();
      }
      const entitlement = info.entitlements.active[entitlementId];
      return {
        userId:uid,configured:true,plans,entitlementId,
        entitlementActive:entitlement?.isActive === true,
        // Web SDK exposes server CustomerInfo, not native signed-entitlement verification.
        // This flag means a fresh SDK response for the currently pinned UID, never a local toggle.
        verified:true,
        expiresAtMillis:entitlement?.expirationDate?.getTime() ?? null,
        willRenew:entitlement?.willRenew ?? null,
        managementUrl:info.managementURL ?? null,
      };
    }
    function request(operation, uid, planId, done) {
      // An obsolete UI action must not invalidate a request for the current account.
      if (!uid || currentUser !== uid) { done(JSON.stringify(result("FAILURE",null,"The account changed. Sign in again to continue."))); return; }
      const token = generation;
      const callbackToken = ++callbackGeneration;
      const isCurrent = () => callbackToken === callbackGeneration && token === generation && currentUser === uid;
      const finish = value => { if (isCurrent()) done(JSON.stringify(value)); };
      if (!configured()) { finish(result("UNAVAILABLE",null,"Web subscriptions are not configured yet.")); return; }
      enqueue(async () => {
        if (!isCurrent()) return;
        try {
          await initialize(uid,isCurrent);
          if (!isCurrent() || !matches(uid, token)) return;
          let info;
          if (operation === "purchase") {
            const pkg = packages.get(planId);
            if (!pkg) { finish(result("FAILURE",null,"This plan is unavailable. Refresh plans and try again.")); return; }
            if (!isCurrent()) return;
            info = (await purchases.purchase({rcPackage:pkg})).customerInfo;
          } else {
            // Identified web subscriptions restore from RevenueCat using the same Firebase UID.
            info = await purchases.getCustomerInfo();
          }
          if (!isCurrent() || !matches(uid, token)) return;
          const state = await snapshot(uid, token, info,isCurrent);
          if (operation === "manage") {
            const url = state.managementUrl;
            if (!url || !/^https:\/\//.test(url)) { finish(result("UNAVAILABLE",state,"No subscription management link is available. Use the store where you subscribed.")); return; }
            if (!isCurrent()) return;
            if (openLink(url) !== true) { finish(result("UNAVAILABLE",state,"The subscription management window was blocked. Use the direct management link, or open subscription settings in the store where you subscribed.")); return; }
          }
          finish(result("SUCCESS",state,operation === "restore" && !state.entitlementActive ? "No active Pro subscription was found for this account. If you purchased on mobile, restore there using the same account." : null));
        } catch (error) {
          const status = error?.errorCode === sdk?.ErrorCode?.UserCancelledError ? "CANCELLED" : error?.errorCode === sdk?.ErrorCode?.PaymentPendingError ? "PENDING" : "FAILURE";
          finish(result(status,null,status === "FAILURE" ? "Could not verify your subscription. Please try again." : null));
        }
      });
    }
    return {
      configured,
      identify(uid, done) {
        currentUser = uid || null; generation++; callbackGeneration++; packages = new Map();
        if (!uid) { done(JSON.stringify(result("SUCCESS",null))); return; }
        request("load",uid,null,done);
      },
      request,
      cancel() { callbackGeneration++; },
    };
  }
  function openManagementLink(browser, url) {
    let popup;
    try {
      // Request an observable handle first: window.open with noopener returns null
      // even on success. Sever its opener before navigating to the external portal.
      popup = browser.open("about:blank", "_blank");
      if (!popup) return false;
      popup.opener = null;
      const policy = popup.document.createElement("meta");
      policy.name = "referrer"; policy.content = "no-referrer";
      popup.document.head.append(policy);
      popup.location.replace(url);
      return true;
    } catch { popup?.close(); return false; }
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {createBridge,openManagementLink};
  else root.bountyBilling = createBridge({
    config:root.bountyPublicConfig || {},
    // Only a same-origin bundled loader may supply the SDK; none ships while web checkout is off.
    loadSdk:typeof root.bountyRevenueCatWebSdk === "function" ? root.bountyRevenueCatWebSdk : null,
    openLink:url => openManagementLink(root,url),
  });
})(globalThis);
