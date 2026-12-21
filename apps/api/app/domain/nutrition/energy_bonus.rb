# frozen_string_literal: true

module Nutrition
  module EnergyBonus
    def for_day(user_id:, date:) = raise(NotImplementedError)
  end

  class NoEnergyBonus
    include EnergyBonus

    def for_day(**)
      { workout_kcal: 0, basal_kcal: nil, workout_note: nil, profile_complete: false, include_in_target: false }
    end
  end
end
