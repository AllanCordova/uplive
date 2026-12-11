# frozen_string_literal: true

class CreateHabits < ActiveRecord::Migration[8.1]
  def change
    create_table :habits do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.text :description
      t.string :color, null: false, default: "none"
      t.integer :schedule_days, array: true, null: false, default: []
      t.boolean :archived, null: false, default: false
      t.integer :position, null: false, default: 0
      t.integer :target_per_day, null: false, default: 1
      t.timestamps
    end

    add_index :habits, [ :user_id, :position ]
    add_index :habits, [ :user_id, :archived ]
  end
end
