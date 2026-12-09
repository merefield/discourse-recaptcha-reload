# frozen_string_literal: true

RSpec.describe "Leaving signup with Google reCAPTCHA" do
  let(:signup_page) { PageObjects::Pages::Signup.new }
  let(:logo) { PageObjects::Components::Logo.new }

  before do
    SiteSetting.enable_local_logins = true
    SiteSetting.enable_local_logins_via_code = false
    SiteSetting.discourse_captcha_enabled = true
    page.driver.with_playwright_page do |playwright_page|
      playwright_page.route(
        %r{^https://www\.google\.com/recaptcha/api\.js\?},
        ->(route, _request) do
          route.fulfill(contentType: "application/javascript", body: <<~JS)
            window.grecaptcha = {
              execute: () => Promise.resolve("test-token"),
              render: () => 1,
            };
            const callback = new URL(document.currentScript.src).searchParams.get("onload");
            window[callback]();
            JS
        end
      )
    end
  end

  shared_examples "a disposable reCAPTCHA runtime" do |version|
    it "opens a fresh document when the visitor returns home after reCAPTCHA loads" do
      SiteSetting.discourse_captcha_provider = "recaptcha_#{version}"
      SiteSetting.public_send("recaptcha_#{version}_site_key=", "test-site-key")
      signup_page.open
      wait_for(timeout: Capybara.default_max_wait_time) do
        page.evaluate_script("typeof window.grecaptcha") == "object"
      end

      logo.click

      expect(page).to have_current_path("/")
      wait_for(timeout: Capybara.default_max_wait_time) do
        page.evaluate_script("typeof window.grecaptcha") == "undefined"
      end
    end
  end

  context "with reCAPTCHA v2" do
    it_behaves_like "a disposable reCAPTCHA runtime", "v2"
  end

  context "with reCAPTCHA v3" do
    it_behaves_like "a disposable reCAPTCHA runtime", "v3"
  end

  it "keeps the current document when the visitor leaves before the email signup loads CAPTCHA" do
    SiteSetting.discourse_captcha_provider = "recaptcha_v3"
    SiteSetting.recaptcha_v3_site_key = "test-site-key"
    SiteSetting.enable_local_logins_via_email = true
    SiteSetting.enable_local_logins_via_code = true
    signup_page.open
    expect(signup_page).to be_open
    expect(page.evaluate_script("typeof window.grecaptcha")).to eq("undefined")
    document_start = page.evaluate_script("performance.timeOrigin")

    logo.click

    expect(page).to have_current_path("/")
    expect(page.evaluate_script("performance.timeOrigin")).to eq(document_start)
  end
end
