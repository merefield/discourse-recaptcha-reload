const AUTH_ROUTES = new Set(["signup", "login", "invites.show"]);
const RECAPTCHA_CALLBACKS = {
  recaptcha_v2: "discourseReCaptchaCallback",
  recaptcha_v3: "discourseReCaptchaV3Callback",
};

export default {
  name: "recaptcha-reload",

  initialize(container) {
    const siteSettings = container.lookup("service:site-settings");
    const callback = RECAPTCHA_CALLBACKS[siteSettings.discourse_captcha_provider];
    if (!siteSettings.discourse_captcha_enabled || !callback) {
      return;
    }

    const scriptSelector = `script[src^="https://www.google.com/recaptcha/api.js?"][src*="onload=${callback}&"]`;
    const router = container.lookup("service:router");
    router.on("routeDidChange", (transition) => {
      if (
        !transition.isAborted &&
        AUTH_ROUTES.has(transition.from?.name) &&
        transition.to &&
        !AUTH_ROUTES.has(transition.to.name) &&
        document.querySelector(scriptSelector)
      ) {
        // A new document discards the script's timers and event listeners.
        window.location.reload();
      }
    });
  },
};
