# frozen_string_literal: true

module Objectives
  class ApplyObjectives
    def initialize(repository:, unit:, habits:, routines:, nutrition:)
      @repository = repository
      @unit = unit
      @habits = habits
      @routines = routines
      @nutrition = nutrition
    end

    def call(user_id:, today: Date.current)
      profile = @repository.find!(user_id)
      raise AlreadyCompleted if profile.status == "completed"

      answers = Answers.new(profile.answers)
      answers.validate_for_apply!
      created = nil

      @unit.call do
        habit_titles = answers.habits_skipped ? [] : @habits.call(user_id:, today:, selections: answers.habits)
        routine_names = answers.workouts_skipped ? [] : @routines.call(user_id:, today:, workout: answers.workouts)
        nutrition = nutrition_result(user_id, today, answers)
        saved = @repository.save(user_id:, status: "completed", answers: profile.answers)
        created = ApplyResult.new(
          status: saved.status,
          answers: saved.answers,
          created: {
            habits: habit_titles,
            routines: routine_names,
            calories_target: nutrition&.calories_target,
            saved_meals: nutrition&.saved_meals || []
          }
        )
      end

      created
    end

    private

    def nutrition_result(user_id, today, answers)
      return if answers.nutrition_skipped

      @nutrition.call(user_id:, today:, body: answers.body, nutrition: answers.nutrition)
    end
  end
end
