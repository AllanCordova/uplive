# frozen_string_literal: true

module Nutrition
  class GetDiary
    def initialize(repository:, energy_bonus: NoEnergyBonus.new)
      @repository = repository
      @energy_bonus = energy_bonus
    end

    def call(user_id:, date:)
      goal = @repository.find_or_create_goal(user_id:)
      entries = @repository.list_entries(user_id:, date:)
      bonus = @energy_bonus.for_day(user_id:, date:)
      workout_kcal = bonus[:workout_kcal].to_i
      include_workout = bonus[:include_in_target]
      DailyDiaryEntity.new(
        date:,
        goal:,
        totals: MacroScaling.sum_entries(entries),
        entries:,
        workout_kcal:,
        basal_kcal: bonus[:basal_kcal],
        workout_note: bonus[:workout_note],
        profile_complete: bonus[:profile_complete] || false,
        include_workout_calories_in_target: include_workout,
        displayed_calories_target: goal.calories_target + (include_workout ? workout_kcal : 0)
      )
    end
  end
end
