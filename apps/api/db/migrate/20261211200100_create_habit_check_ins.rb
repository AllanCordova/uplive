# frozen_string_literal: true

class CreateHabitCheckIns < ActiveRecord::Migration[8.1]
  def change
    create_table :habit_check_ins do |t|
      t.references :habit, null: false, foreign_key: true
      t.date :occurred_on, null: false
      t.integer :count, null: false, default: 0
      t.timestamps
    end

    add_index :habit_check_ins, [ :habit_id, :occurred_on ], unique: true
  end
end
