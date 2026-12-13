class AddHabitLinkToWorkouts < ActiveRecord::Migration[8.1]
  def change
    add_reference :routines, :habit, null: true, foreign_key: { on_delete: :nullify }
    add_reference :workout_sessions, :linked_habit, null: true, foreign_key: { to_table: :habits, on_delete: :nullify }
    add_column :workout_sessions, :habit_incremented, :boolean, default: false, null: false
  end
end
