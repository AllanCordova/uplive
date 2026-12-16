# frozen_string_literal: true

class CreateSportMilestones < ActiveRecord::Migration[8.1]
  def change
    create_table :sport_milestones do |t|
      t.references :user, null: false, foreign_key: true
      t.string :activity_name, null: false
      t.string :title, null: false
      t.decimal :distance_km, precision: 8, scale: 2
      t.integer :duration_seconds
      t.string :status, null: false, default: "open"
      t.date :completed_on
      t.timestamps
    end
  end
end
