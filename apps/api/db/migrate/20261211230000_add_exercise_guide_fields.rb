# frozen_string_literal: true

class AddExerciseGuideFields < ActiveRecord::Migration[8.1]
  def change
    add_column :exercises, :muscle_group, :string, null: false, default: "other"
    add_column :exercises, :description, :text
    add_column :exercises, :gif_url, :string
  end
end
