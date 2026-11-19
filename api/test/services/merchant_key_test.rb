require "test_helper"

class MerchantKeyTest < ActiveSupport::TestCase
  test "removes payment prefixes from card statements" do
    assert_equal "ITALIANO FACIL ITF", MerchantKey.for("PG *ITALIANO FACIL ITF")
    assert_equal "UBERRIDES", MerchantKey.for("DL*UBERRIDES")
    assert_equal "BARMOUNTICE", MerchantKey.for("MP *BARMOUNTICE")
  end

  test "removes the prefix and trailing store number together" do
    assert_equal "YAKISOBA DO CHEN", MerchantKey.for("WPS*YAKISOBA DO CHEN 2")
  end

  test "collapses padding around the asterisk" do
    assert_equal "AMAZON BR", MerchantKey.for("AMAZON BR   *AMAZON BR")
  end

  test "drops symbols and transliterates accents" do
    assert_equal "PIZZA HUT EXP NOVA AM", MerchantKey.for("PIZZA HUT EXP NOVA AM©")
    assert_equal "ACUCAR", MerchantKey.for("Açúcar")
  end

  test "keeps merchants without a prefix as they are" do
    assert_equal "SUPERMERCADO GUANABARA", MerchantKey.for("SUPERMERCADO GUANABARA")
  end

  test "is case and spacing insensitive" do
    assert_equal MerchantKey.for("Supermercado  Guanabara"), MerchantKey.for("SUPERMERCADO GUANABARA")
  end

  test "falls back to the description when nothing is left" do
    assert_equal "PG *", MerchantKey.for("PG *")
  end

  test "returns an empty key for blank input" do
    assert_equal "", MerchantKey.for(nil)
    assert_equal "", MerchantKey.for("  ")
  end
end
