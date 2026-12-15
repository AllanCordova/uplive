# frozen_string_literal: true

class AddCustomToExercises < ActiveRecord::Migration[8.0]
  STARTER_NAMES = [
    "bench press", "incline dumbbell press", "overhead press", "lat pulldown", "barbell row",
    "pull-up", "squat", "romanian deadlift", "leg press", "walking lunge", "leg curl",
    "calf raise", "dumbbell curl", "triceps pushdown", "plank", "cable crunch", "face pull",
    "lateral raise",
    "walking", "running", "cycling", "swimming", "jump rope", "hiking", "elliptical",
    "stationary bike", "rowing machine", "stair climbing",
    "soccer", "basketball", "tennis", "volleyball", "badminton", "table tennis",
    "cricket", "baseball", "golf", "rugby"
  ].freeze

  def change
    add_column :exercises, :custom, :boolean, default: true, null: false

    reversible do |dir|
      dir.up do
        sql = ActiveRecord::Base.sanitize_sql_array(
          [ "UPDATE exercises SET custom = FALSE WHERE LOWER(name) IN (?)", STARTER_NAMES ]
        )
        execute(sql)
      end
    end
  end
end
