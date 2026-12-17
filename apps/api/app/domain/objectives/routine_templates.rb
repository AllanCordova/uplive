# frozen_string_literal: true

module Objectives
  module RoutineTemplates
    HOME = [ "Squat", "Walking Lunge", "Pull-Up", "Plank", "Calf Raise" ].freeze
    COMPOUNDS = [ "Squat", "Bench Press", "Overhead Press", "Barbell Row", "Romanian Deadlift" ].freeze
    LISTS = {
      "Full body A" => [ "Squat", "Bench Press", "Barbell Row", "Plank" ],
      "Full body B" => [ "Romanian Deadlift", "Overhead Press", "Lat Pulldown", "Dumbbell Curl" ],
      "Full body C" => [ "Leg Press", "Incline Dumbbell Press", "Pull-Up", "Calf Raise" ],
      "Push" => [ "Bench Press", "Overhead Press", "Incline Dumbbell Press", "Lateral Raise", "Triceps Pushdown" ],
      "Pull" => [ "Lat Pulldown", "Barbell Row", "Pull-Up", "Face Pull", "Dumbbell Curl" ],
      "Legs" => [ "Squat", "Romanian Deadlift", "Leg Press", "Leg Curl", "Calf Raise", "Walking Lunge" ],
      "Upper A" => [ "Bench Press", "Barbell Row", "Overhead Press", "Lat Pulldown", "Dumbbell Curl" ],
      "Lower A" => [ "Squat", "Romanian Deadlift", "Leg Press", "Calf Raise" ],
      "Upper B" => [ "Overhead Press", "Pull-Up", "Incline Dumbbell Press", "Face Pull", "Triceps Pushdown" ],
      "Lower B" => [ "Leg Press", "Walking Lunge", "Leg Curl", "Plank" ]
    }.freeze
    BLOCKED = {
      "knees" => [ "Squat", "Walking Lunge", "Leg Press" ],
      "lower_back" => [ "Romanian Deadlift", "Barbell Row" ],
      "shoulders" => [ "Overhead Press", "Lateral Raise", "Incline Dumbbell Press" ],
      "wrists" => [ "Bench Press", "Dumbbell Curl" ]
    }.freeze
    FOCUS_EXTRAS = {
      "chest" => [ "Incline Dumbbell Press", "Bench Press" ],
      "back" => [ "Pull-Up", "Lat Pulldown", "Barbell Row" ],
      "shoulders" => [ "Lateral Raise", "Overhead Press", "Face Pull" ],
      "arms" => [ "Dumbbell Curl", "Triceps Pushdown" ],
      "legs" => [ "Squat", "Romanian Deadlift", "Walking Lunge", "Calf Raise" ],
      "core" => [ "Plank", "Cable Crunch" ]
    }.freeze
    SESSION_COUNT = { 30 => 4, 45 => 5, 60 => 6, 90 => 8 }.freeze

    def self.cap_for(minutes)
      length = minutes.to_i
      return SESSION_COUNT[length] if SESSION_COUNT.key?(length)
      return 4 if length <= 35
      return 5 if length <= 50
      return 6 if length <= 75

      8
    end

    module_function

    def names_for(day_count, experience)
      count = day_count.to_i
      names = if count <= 2
        [ "Full body A", "Full body B" ]
      elsif count == 3 && experience.to_s == "beginner"
        [ "Full body A", "Full body B", "Full body C" ]
      elsif count == 4
        [ "Upper A", "Lower A", "Upper B", "Lower B" ]
      else
        [ "Push", "Pull", "Legs" ]
      end
      names.first([ names.size, count ].min)
    end

    def blocked_names(avoid)
      Array(avoid).flat_map { |area| BLOCKED[area.to_s] || [] }.uniq
    end
  end
end
