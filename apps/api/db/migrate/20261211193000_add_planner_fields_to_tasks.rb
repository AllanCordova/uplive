# frozen_string_literal: true

class AddPlannerFieldsToTasks < ActiveRecord::Migration[8.1]
  def change
    change_table :tasks, bulk: true do |t|
      t.string :status, null: false, default: "pending"
      t.datetime :completed_at
      t.datetime :due_at
      t.string :priority, null: false, default: "none"
      t.boolean :starred, null: false, default: false
    end

    add_index :tasks, [ :user_id, :status ]
    add_index :tasks, [ :user_id, :due_at ]
    add_index :tasks, [ :user_id, :priority ]
    add_index :tasks, [ :user_id, :starred ]
  end
end
