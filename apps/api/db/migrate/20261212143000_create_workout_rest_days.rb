# frozen_string_literal: true

class CreateWorkoutRestDays < ActiveRecord::Migration[8.1]
  def change
    create_table :workout_rest_days do |t|
      t.references :user, null: false, foreign_key: true
      t.date :occurred_on, null: false
      t.timestamps
    end
    add_index :workout_rest_days, %i[user_id occurred_on], unique: true
  end
end
