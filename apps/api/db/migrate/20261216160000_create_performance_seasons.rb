# frozen_string_literal: true

class CreatePerformanceSeasons < ActiveRecord::Migration[8.1]
  def change
    create_table :performance_seasons do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.date :started_on, null: false
      t.integer :length_days, null: false, default: 90
      t.string :status, null: false, default: "active"
      t.date :closed_on
      t.timestamps
    end
    add_index :performance_seasons, :user_id, unique: true, where: "status = 'active'",
      name: "index_one_active_performance_season_per_user"

    create_table :season_reports do |t|
      t.references :performance_season, null: false, foreign_key: true, index: { unique: true }
      t.integer :strength
      t.integer :agility
      t.integer :vitality
      t.integer :discipline
      t.integer :strength_rise
      t.integer :agility_rise
      t.integer :vitality_rise
      t.integer :discipline_rise
      t.timestamps
    end

    create_table :vitality_habit_links do |t|
      t.references :user, null: false, foreign_key: true
      t.references :habit, null: false, foreign_key: true
      t.timestamps
    end
    add_index :vitality_habit_links, %i[user_id habit_id], unique: true
  end
end
