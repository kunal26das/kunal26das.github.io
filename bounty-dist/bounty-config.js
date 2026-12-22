// Public browser configuration. Never put a RevenueCat sk_ secret key here.
// Web checkout is off: no web products are mapped, and the paywall says Bounty Pro is coming soon.
// Before turning it on, map the web products, finish the web billing review, bundle the RevenueCat Web SDK with the
// site (same origin) and use a sandbox rcb_sb_ key on a staging host first.
globalThis.bountyPublicConfig = Object.freeze({
  webCheckoutEnabled: false,
  revenueCatWebKey: "",
  revenueCatEntitlement: "pro",
});
