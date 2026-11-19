class CreateMerchantRules < ActiveRecord::Migration[8.1]
  def change
    create_table :merchant_rules, id: :uuid, default: "gen_random_uuid()" do |t|
      t.references :user, null: false, foreign_key: true
      t.references :category, null: false, foreign_key: true, type: :uuid
      t.string :merchant_key, null: false
      t.string :source, null: false, default: "learned"

      t.timestamps
    end

    add_index :merchant_rules, [:user_id, :merchant_key], unique: true
  end
end
