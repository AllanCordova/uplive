# frozen_string_literal: true

class AddScheduleToRoutines < ActiveRecord::Migration[8.1]
  def change
    add_column :routines, :schedule_days, :integer, array: true, null: false, default: []
    add_column :routines, :repeats, :boolean, null: false, default: true
  end
end
