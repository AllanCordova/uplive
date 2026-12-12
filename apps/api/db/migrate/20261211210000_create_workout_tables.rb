# frozen_string_literal: true

class CreateWorkoutTables < ActiveRecord::Migration[8.1]
  def change
    create_table :exercises do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.string :measure_kind, null: false, default: "weight_reps"
      t.boolean :archived, null: false, default: false
      t.timestamps
    end
    add_index :exercises, [ :user_id, :name ]

    create_table :routines do |t|
      t.references :user, null: false, foreign_key: true
      t.string :name, null: false
      t.text :notes
      t.integer :position, null: false, default: 0
      t.boolean :archived, null: false, default: false
      t.timestamps
    end
    add_index :routines, [ :user_id, :position ]

    create_table :routine_exercises do |t|
      t.references :routine, null: false, foreign_key: true
      t.references :exercise, null: false, foreign_key: true
      t.integer :position, null: false, default: 0
      t.integer :target_sets, null: false, default: 3
      t.integer :target_reps
      t.decimal :target_weight, precision: 8, scale: 2
      t.integer :target_duration_seconds
      t.timestamps
    end
    add_index :routine_exercises, [ :routine_id, :position ]

    create_table :workout_sessions do |t|
      t.references :user, null: false, foreign_key: true
      t.references :routine, foreign_key: true
      t.string :name, null: false
      t.string :status, null: false, default: "in_progress"
      t.date :occurred_on, null: false
      t.datetime :started_at, null: false
      t.datetime :completed_at
      t.timestamps
    end
    add_index :workout_sessions, [ :user_id, :occurred_on ]
    add_index :workout_sessions, [ :user_id, :status ]

    create_table :session_exercises do |t|
      t.references :workout_session, null: false, foreign_key: true
      t.references :exercise, foreign_key: true
      t.string :exercise_name, null: false
      t.string :measure_kind, null: false
      t.integer :position, null: false, default: 0
      t.timestamps
    end
    add_index :session_exercises, [ :workout_session_id, :position ]

    create_table :session_sets do |t|
      t.references :session_exercise, null: false, foreign_key: true
      t.integer :position, null: false, default: 0
      t.decimal :weight, precision: 8, scale: 2
      t.integer :reps
      t.integer :duration_seconds
      t.boolean :completed, null: false, default: false
      t.timestamps
    end
    add_index :session_sets, [ :session_exercise_id, :position ]
  end
end
