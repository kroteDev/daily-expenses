class MerchantRule < ApplicationRecord
  DEFAULT_CATEGORY_NAME = "Sem categoria"
  SOURCES = %w[learned manual].freeze

  belongs_to :user
  belongs_to :category

  validates :merchant_key, presence: true, uniqueness: { scope: :user_id }
  validates :source, inclusion: { in: SOURCES }

  def self.learn_from(expense)
    return if expense.category.name == DEFAULT_CATEGORY_NAME

    rule = find_or_initialize_by(user_id: expense.user_id, merchant_key: MerchantKey.for(expense.name))
    rule.update!(category: expense.category)
  end
end
