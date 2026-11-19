require "test_helper"
require "rake"

class MerchantRulesTaskTest < ActiveSupport::TestCase
  setup do
    Rails.application.load_tasks unless Rake::Task.task_defined?("merchant_rules:backfill")
    @user = users(:one)
    @food = @user.categories.create!(name: "Alimentação")
    @transport = @user.categories.create!(name: "Transporte")
    @default = @user.categories.find_or_create_by!(name: "Sem categoria")
    @user.expenses.delete_all
    @user.merchant_rules.delete_all
  end

  teardown do
    Rake::Task["merchant_rules:backfill"].reenable
    Rake::Task["merchant_rules:recategorize"].reenable
  end

  test "backfill uses the most recent non-default category per merchant" do
    seed_expense("PG *PADARIA", Date.new(2026, 9, 1), @food)
    seed_expense("PADARIA", Date.new(2026, 10, 1), @transport)
    seed_expense("PADARIA", Date.new(2026, 11, 1), @default)

    capture_io { Rake::Task["merchant_rules:backfill"].invoke }

    assert_equal @transport, @user.merchant_rules.find_by!(merchant_key: "PADARIA").category
    assert_equal 1, @user.merchant_rules.count
  end

  test "backfill does not overwrite rules that already exist" do
    @user.merchant_rules.create!(category: @food, merchant_key: "PADARIA")
    seed_expense("PADARIA", Date.new(2026, 10, 1), @transport)

    capture_io { Rake::Task["merchant_rules:backfill"].invoke }

    assert_equal @food, @user.merchant_rules.find_by!(merchant_key: "PADARIA").category
  end

  test "recategorize moves default expenses that match a rule and keeps the rest" do
    @user.merchant_rules.create!(category: @food, merchant_key: "PADARIA")
    matching = @user.expenses.create!(name: "PG *PADARIA", date: Date.today, price_cents: 100, category: @default)
    other = @user.expenses.create!(name: "LOJA NOVA", date: Date.today, price_cents: 200, category: @default)

    capture_io { Rake::Task["merchant_rules:recategorize"].invoke }

    assert_equal @food, matching.reload.category
    assert_equal @default, other.reload.category
  end

  private

  # Seeds history without callbacks, the way rows imported before learning existed look.
  def seed_expense(name, date, category)
    expense = @user.expenses.create!(name: name, date: date, price_cents: 100, category: @default)
    expense.update_column(:category_id, category.id)
    expense
  end
end
