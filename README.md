# Discourse reCAPTCHA reload

A companion plugin for sites using Google reCAPTCHA v2 or v3 through the bundled Discourse Captcha plugin. It ends the reCAPTCHA script's lifetime when a visitor leaves an authentication flow.

## Why it exists

Discourse loads reCAPTCHA when an authentication screen needs it. When a visitor follows an in-app link, Discourse changes the screen within the same browser document. The form can disappear while Google's script, timers, and event listeners stay active. The v3 badge can also remain visible on the topic list. This plugin gives that script a shorter lifetime so it stops running during ordinary browsing. [Original report on Discourse Meta](https://meta.discourse.org/t/discourse-captcha/291383/34?tl=en)

## How it works

When a visitor follows a link from signup, login, or an invitation to another part of the site, the plugin checks whether the current document contains the bundled provider's reCAPTCHA script. It identifies v2 and v3 by the callback in the script URL. For links handled by Discourse's navigation hook, the browser goes straight to a new document with the full destination URL, including any query string and fragment. The previous document stays on the original URL until the browser leaves it.

Navigation that bypasses the hook, such as the browser's Back button, reloads the destination after Discourse finishes the transition. In both cases the new document discards the previous script's execution environment and any badge it added.

Regular full-page authentication redirects already create a fresh document. A failed attempt stays on the form so visitors can correct it and retry, and a pending-approval screen stays visible until the visitor leaves. Links between authentication screens keep the same document so Discourse can hand off form state.

## Install on a self-hosted site

Add this clone command to the existing `after_code` plugin installation hook in `containers/app.yml`, alongside your other plugin clone commands.

```sh
git clone https://github.com/merefield/discourse-recaptcha-reload.git
```

Rebuild from `/var/discourse` with `./launcher rebuild app`. [Discourse’s self-hosted plugin installation guide](https://meta.discourse.org/t/install-plugins-on-a-self-hosted-site/19157)

The companion activates automatically when `discourse_captcha_enabled` is on and `discourse_captcha_provider` is set to `recaptcha_v2` or `recaptcha_v3`. Manage the site and secret keys through the bundled Discourse Captcha plugin.

## Verify the behaviour

While logged out, open signup and reach the step that loads reCAPTCHA. In your browser's Network panel, enable **Preserve log**, then click the site logo. The destination should make a new document request and should load without the reCAPTCHA badge. In an email-code flow, leaving before the CAPTCHA step should keep the normal in-app navigation.

Once the bundled plugin manages reCAPTCHA's lifecycle, remove this companion's clone command and rebuild.
