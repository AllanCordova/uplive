# frozen_string_literal: true

module Performance
  class CreateSportMilestone
    def initialize(milestones:)
      @milestones = milestones
    end

    def call(user_id:, activity_name:, title:, distance_km: nil, duration_seconds: nil)
      @milestones.create(user_id:, activity_name:, title:, distance_km:, duration_seconds:)
    end
  end
end
