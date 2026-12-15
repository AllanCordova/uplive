# frozen_string_literal: true

class CreatePerformanceSettings < ActiveRecord::Migration[8.1]
  def change
    create_table :performance_settings do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.string :sex
      t.integer :age_years
      t.decimal :height_cm, precision: 5, scale: 1
      t.boolean :include_workout_calories_in_target, null: false, default: false
      t.timestamps
    end
  end
end
