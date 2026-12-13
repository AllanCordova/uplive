class CreateNutritionTables < ActiveRecord::Migration[8.1]
  def change
    create_table :nutrition_goals do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.integer :calories_target, null: false, default: 2000
      t.decimal :protein_target_g, precision: 6, scale: 1, null: false, default: 150.0
      t.decimal :carbs_target_g, precision: 6, scale: 1, null: false, default: 200.0
      t.decimal :fat_target_g, precision: 6, scale: 1, null: false, default: 65.0
      t.timestamps
    end

    create_table :foods do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.string :brand
      t.decimal :serving_size, precision: 8, scale: 2, null: false, default: 100.0
      t.string :serving_unit, null: false, default: "g"
      t.decimal :calories, precision: 8, scale: 2, null: false, default: 0
      t.decimal :protein_g, precision: 7, scale: 2, null: false, default: 0
      t.decimal :carbs_g, precision: 7, scale: 2, null: false, default: 0
      t.decimal :fat_g, precision: 7, scale: 2, null: false, default: 0
      t.string :source, null: false, default: "custom"
      t.string :external_id
      t.boolean :archived, null: false, default: false
      t.timestamps
    end

    add_index :foods, %i[user_id name]
    add_index :foods, %i[user_id archived]
    add_index :foods, %i[user_id external_id]

    create_table :meal_entries do |t|
      t.references :user, null: false, foreign_key: true
      t.references :food, null: true, foreign_key: { on_delete: :nullify }
      t.date :occurred_on, null: false
      t.string :meal_slot, null: false
      t.string :name, null: false
      t.decimal :quantity, precision: 8, scale: 2, null: false, default: 1
      t.string :unit, null: false, default: "serving"
      t.decimal :calories, precision: 8, scale: 2, null: false, default: 0
      t.decimal :protein_g, precision: 7, scale: 2, null: false, default: 0
      t.decimal :carbs_g, precision: 7, scale: 2, null: false, default: 0
      t.decimal :fat_g, precision: 7, scale: 2, null: false, default: 0
      t.integer :position, null: false, default: 0
      t.timestamps
    end

    add_index :meal_entries, %i[user_id occurred_on meal_slot]
    add_index :meal_entries, %i[user_id occurred_on]
  end
end
