class Category < ApplicationRecord
  belongs_to :user
  has_many :expenses, dependent: :nullify
  has_many :merchant_rules, dependent: :destroy

  validates :name, presence: true
end
