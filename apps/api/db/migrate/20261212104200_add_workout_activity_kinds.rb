# frozen_string_literal: true

class AddWorkoutActivityKinds < ActiveRecord::Migration[8.1]
  def change
    add_column :exercises, :activity_kind, :string, null: false, default: "strength"
    add_column :routine_exercises, :target_intensity, :integer
    add_column :session_sets, :intensity, :integer
  end
end
