# frozen_string_literal: true

module Performance
  class UpdatePerformanceSettings
    KEYS = %i[sex age_years height_cm include_workout_calories_in_target].freeze

    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, **attributes)
      @repository.save(user_id:, attributes: attributes.slice(*KEYS))
    end
  end
end
