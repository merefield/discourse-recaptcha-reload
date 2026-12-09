# Discourse reCAPTCHA reload

A companion to the bundled Discourse Captcha plugin. It covers Google reCAPTCHA v2 and v3. When a visitor leaves signup, login, or an invitation through in-app navigation, it reloads the destination if Discourse loaded the configured provider's script in that document. The reload ends the script's execution and removes any badge it added.

## Installation

Place this directory under `plugins/` and restart Discourse. For a self-hosted Docker installation, include this plugin in your usual plugin install hook and rebuild. The plugin activates automatically when Discourse Captcha is enabled and the provider is set to `recaptcha_v2` or `recaptcha_v3`. It has no settings of its own.

## Behaviour

Existing full-page authentication redirects already create a fresh document. The workaround covers in-app navigation out of the authentication routes. A failed attempt keeps the form open so the visitor can correct it and retry. Moving between the authentication routes preserves form handoff, and a pending-approval screen stays visible until the visitor leaves.

The workaround recognizes the script by the callbacks used by the bundled reCAPTCHA components. Remove this companion plugin after the bundled plugin handles the script lifecycle.

[Original report](https://meta.discourse.org/t/discourse-captcha/291383/34?tl=en)
