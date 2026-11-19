namespace :merchant_rules do
  desc "Create a rule per merchant from existing expenses, using the most recent non-default category"
  task backfill: :environment do
    created = 0

    User.find_each do |user|
      known_keys = user.merchant_rules.pluck(:merchant_key).to_set

      user.expenses.includes(:category).order(date: :desc, created_at: :desc).each do |expense|
        next if expense.category.name == MerchantRule::DEFAULT_CATEGORY_NAME

        key = MerchantKey.for(expense.name)
        next if known_keys.include?(key)

        MerchantRule.create!(user: user, category: expense.category, merchant_key: key)
        known_keys << key
        created += 1
      end
    end

    puts "Rules created: #{created}"
  end

  desc "Move 'Sem categoria' expenses to the category of their merchant rule"
  task recategorize: :environment do
    moved = 0

    User.find_each do |user|
      default_category = user.categories.find_by(name: MerchantRule::DEFAULT_CATEGORY_NAME)
      next unless default_category

      rules = user.merchant_rules.pluck(:merchant_key, :category_id).to_h

      user.expenses.where(category: default_category).find_each do |expense|
        category_id = rules[MerchantKey.for(expense.name)]
        next unless category_id

        Expense.where(id: expense.id).update_all(category_id: category_id, updated_at: Time.current)
        moved += 1
      end
    end

    puts "Expenses recategorized: #{moved}"
  end
end
