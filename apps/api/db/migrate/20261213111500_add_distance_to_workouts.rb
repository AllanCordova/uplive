# frozen_string_literal: true

class AddDistanceToWorkouts < ActiveRecord::Migration[8.0]
  def change
    add_column :exercises, :supports_distance, :boolean, default: false, null: false
    add_column :routine_exercises, :target_distance_km, :decimal, precision: 8, scale: 2
    add_column :session_exercises, :supports_distance, :boolean, default: false, null: false
    add_column :session_sets, :distance_km, :decimal, precision: 8, scale: 2

    reversible do |dir|
      dir.up do
        execute <<~SQL.squish
          UPDATE exercises
          SET supports_distance = TRUE
          WHERE activity_kind = 'cardio' AND LOWER(name) <> 'jump rope'
        SQL
      end
    end
  end
end
