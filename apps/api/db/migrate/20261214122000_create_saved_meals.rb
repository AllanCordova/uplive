class CreateSavedMeals < ActiveRecord::Migration[8.1]
  def change
    create_table :saved_meals do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.text :notes
      t.decimal :default_servings, precision: 8, scale: 2, null: false, default: 1

      t.timestamps
    end
    add_index :saved_meals, %i[user_id name]

    create_table :saved_meal_items do |t|
      t.references :saved_meal, null: false, foreign_key: true
      t.references :food, null: true, foreign_key: { on_delete: :nullify }
      t.string :name, null: false
      t.decimal :quantity, precision: 8, scale: 2, null: false
      t.string :unit, null: false, default: "g"
      t.decimal :calories, precision: 8, scale: 1, null: false, default: 0
      t.decimal :protein_g, precision: 8, scale: 1, null: false, default: 0
      t.decimal :carbs_g, precision: 8, scale: 1, null: false, default: 0
      t.decimal :fat_g, precision: 8, scale: 1, null: false, default: 0
      t.integer :position, null: false, default: 0

      t.timestamps
    end
    add_index :saved_meal_items, %i[saved_meal_id position]
  end
end
