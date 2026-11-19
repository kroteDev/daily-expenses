# frozen_string_literal: true

# Loads the user's merchant rules once, so an import does one query instead of one per row.
class MerchantCategoryResolver
  def initialize(user, default_category)
    @default_category_id = default_category.id
    @category_ids_by_key = user.merchant_rules.pluck(:merchant_key, :category_id).to_h
  end

  def category_id_for(merchant_key)
    @category_ids_by_key.fetch(merchant_key, @default_category_id)
  end

  def learned?(merchant_key)
    @category_ids_by_key.key?(merchant_key)
  end
end
