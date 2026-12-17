# frozen_string_literal: true

module Objectives
  class ApplyRoutinePlan
    def initialize(list_exercises:, list_routines:, list_habits:, create_routine:)
      @list_exercises = list_exercises
      @list_routines = list_routines
      @list_habits = list_habits
      @create_routine = create_routine
    end

    def call(user_id:, today:, workout:)
      exercises = @list_exercises.call(user_id:)
      existing = @list_routines.call(user_id:).map { |routine| routine.name.to_s.strip.downcase }
      habit_id = workout_habit_id(user_id, today)

      RoutinePlan.build(workout:, exercises:).filter_map do |attrs|
        next if existing.include?(attrs[:name].downcase)

        routine = @create_routine.call(user_id:, habit_id:, **attrs)
        existing << routine.name.downcase
        routine.name
      end
    end

    private

    def workout_habit_id(user_id, today)
      @list_habits.call(user_id:, today:).find { |habit| habit.title == "Work out" }&.id
    end
  end
end
