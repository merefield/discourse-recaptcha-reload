# frozen_string_literal: true

module PageObjects
  module Components
    class RecaptchaReloadLogo < Logo
      def use_destination(url)
        page.execute_script(
          "document.querySelector(arguments[0]).closest('a').href = arguments[1]",
          SELECTOR,
          url
        )
      end
    end
  end
end
