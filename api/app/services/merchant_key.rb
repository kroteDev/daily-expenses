# frozen_string_literal: true

# Reduces a card statement description to the merchant it refers to, so the same
# place maps to the same key across months:
#   "PG *ITALIANO FACIL ITF"  -> "ITALIANO FACIL ITF"
#   "WPS*YAKISOBA DO CHEN 2"  -> "YAKISOBA DO CHEN"
class MerchantKey
  PAYMENT_PREFIX = /\A[^*]{1,15}\*\s*/
  TRAILING_NUMBER = /\s+\d+\z/
  UNSUPPORTED_CHARACTERS = /[^A-Z0-9\s*.&'\-]/

  def self.for(description)
    new(description).call
  end

  def initialize(description)
    @description = description.to_s
  end

  def call
    normalized.presence || @description.squish.upcase
  end

  private

  def normalized
    text = I18n.transliterate(@description.upcase)
    text = text.gsub(UNSUPPORTED_CHARACTERS, " ").squish
    text = text.sub(PAYMENT_PREFIX, "")
    text = text.squish.sub(TRAILING_NUMBER, "")
    text.strip
  end
end
