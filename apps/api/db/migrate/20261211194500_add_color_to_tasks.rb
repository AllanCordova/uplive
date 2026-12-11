# frozen_string_literal: true

class AddColorToTasks < ActiveRecord::Migration[8.1]
  def change
    add_column :tasks, :color, :string, null: false, default: "none"
  end
end
