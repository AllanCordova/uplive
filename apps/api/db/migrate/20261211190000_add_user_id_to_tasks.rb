# frozen_string_literal: true

class AddUserIdToTasks < ActiveRecord::Migration[8.1]
  def change
    # Existing rows have no owner; clear them before requiring user_id.
    reversible do |direction|
      direction.up { execute "DELETE FROM tasks" }
    end

    add_reference :tasks, :user, null: false, foreign_key: true
    remove_index :tasks, :position
    add_index :tasks, [ :user_id, :position ]
  end
end
