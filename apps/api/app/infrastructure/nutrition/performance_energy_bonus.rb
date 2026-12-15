# frozen_string_literal: true

module Nutrition
  class PerformanceEnergyBonus
    include EnergyBonus

    def initialize(source:)
      @source = source
    end

    def for_day(user_id:, date:)
      result = Performance::EnergyBalance.build(
        from: date, to: date, facts: @source.load(user_id:, from: date, to: date)
      )
      {
        workout_kcal: result.days.first.workout_kcal.to_i,
        include_in_target: result.settings.include_workout_calories_in_target
      }
    end
  end
end
