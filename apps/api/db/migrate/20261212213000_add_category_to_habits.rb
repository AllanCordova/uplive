# frozen_string_literal: true

class AddCategoryToHabits < ActiveRecord::Migration[8.1]
  def change
    add_column :habits, :category, :string, null: false, default: "general"
    add_index :habits, [ :user_id, :category ]
  end
end
