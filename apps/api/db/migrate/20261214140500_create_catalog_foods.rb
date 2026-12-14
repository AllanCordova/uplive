class CreateCatalogFoods < ActiveRecord::Migration[8.1]
  def change
    create_table :catalog_foods do |t|
      t.string :external_id, null: false
      t.string :name, null: false
      t.string :brand
      t.string :image_url
      t.decimal :serving_size, precision: 8, scale: 2, null: false, default: 100
      t.string :serving_unit, null: false, default: "g"
      t.decimal :calories, precision: 8, scale: 1, null: false, default: 0
      t.decimal :protein_g, precision: 8, scale: 1, null: false, default: 0
      t.decimal :carbs_g, precision: 8, scale: 1, null: false, default: 0
      t.decimal :fat_g, precision: 8, scale: 1, null: false, default: 0
      t.datetime :synced_at, null: false

      t.timestamps
    end

    add_index :catalog_foods, :external_id, unique: true
    add_index :catalog_foods, :synced_at
  end
end
