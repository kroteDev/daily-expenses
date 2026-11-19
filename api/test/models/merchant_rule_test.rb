require "test_helper"

class MerchantRuleTest < ActiveSupport::TestCase
  setup do
    @user = users(:one)
    @food = @user.categories.create!(name: "Alimentação")
    @default = @user.categories.find_or_create_by!(name: "Sem categoria")
  end

  test "learns a rule when an expense is moved to a real category" do
    expense = @user.expenses.create!(name: "PG *ITALIANO FACIL ITF", date: Date.today, price_cents: 3983, category: @default)

    expense.update!(category: @food)

    assert_equal @food, MerchantRule.find_by!(user: @user, merchant_key: "ITALIANO FACIL ITF").category
  end

  test "learns from a new expense created with a real category" do
    @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 1200, category: @food)

    assert_equal @food, MerchantRule.find_by!(user: @user, merchant_key: "FIO CRUZ").category
  end

  test "does not learn from the default category" do
    expense = @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 1200, category: @default)

    assert_not MerchantRule.exists?(user: @user, merchant_key: "FIO CRUZ")

    expense.update!(price_cents: 1300)
    assert_not MerchantRule.exists?(user: @user)
  end

  test "updates the rule when the same merchant is recategorized" do
    lazer = @user.categories.create!(name: "Lazer")
    @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 1200, category: @food)

    @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 900, category: lazer)

    assert_equal 1, MerchantRule.where(user: @user, merchant_key: "FIO CRUZ").count
    assert_equal lazer, MerchantRule.find_by!(user: @user, merchant_key: "FIO CRUZ").category
  end

  test "rules are scoped to the user" do
    @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 1200, category: @food)

    assert_not MerchantRule.exists?(user: users(:two), merchant_key: "FIO CRUZ")
  end

  test "rules are removed with their category" do
    expense = @user.expenses.create!(name: "FIO CRUZ", date: Date.today, price_cents: 1200, category: @food)
    expense.update!(category: @default)

    assert_difference "MerchantRule.count", -1 do
      @food.destroy!
    end
  end
end
