import { next } from "@ember/runloop";
import { apiInitializer } from "discourse/lib/api";
import getURL from "discourse/lib/get-url";

const AUTH_ROUTES = new Set(["signup", "login", "invites.show"]);
const RECAPTCHA_CALLBACKS = {
  recaptcha_v2: "discourseReCaptchaCallback",
  recaptcha_v3: "discourseReCaptchaV3Callback",
};

export default apiInitializer((api) => {
  const siteSettings = api.container.lookup("service:site-settings");
  const callback = RECAPTCHA_CALLBACKS[siteSettings.discourse_captcha_provider];
  if (!siteSettings.discourse_captcha_enabled || !callback) {
    return;
  }

  const scriptSelector = `script[src^="https://www.google.com/recaptcha/api.js?"][src*="onload=${callback}&"]`;
  const hasRecaptcha = () => Boolean(document.querySelector(scriptSelector));
  const router = api.container.lookup("service:router");

  api.registerValueTransformer(
    "full-page-refresh-on-navigation",
    ({ value, context: { url } }) => {
      if (
        value ||
        !AUTH_ROUTES.has(router.currentRouteName) ||
        !hasRecaptcha()
      ) {
        return value;
      }

      try {
        const destination = new URL(getURL(url), window.location.href);
        if (
          destination.origin === window.location.origin &&
          destination.pathname.startsWith(router.rootURL) &&
          !AUTH_ROUTES.has(router.recognize(destination.pathname)?.name)
        ) {
          return true;
        }
      } catch {
        return value;
      }
      return value;
    }
  );

  router.on("routeDidChange", (transition) => {
    if (
      !transition.isAborted &&
      AUTH_ROUTES.has(transition.from?.name) &&
      transition.to &&
      !AUTH_ROUTES.has(transition.to.name) &&
      hasRecaptcha()
    ) {
      // History navigation can bypass the transformer. Let URL updates settle first.
      transition.followRedirects().then(() => {
        next(() => {
          if (!AUTH_ROUTES.has(router.currentRouteName)) {
            window.location.reload();
          }
        });
      });
    }
  });
});
