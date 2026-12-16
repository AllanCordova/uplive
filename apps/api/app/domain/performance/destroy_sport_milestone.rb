# frozen_string_literal: true

module Performance
  class DestroySportMilestone
    def initialize(milestones:)
      @milestones = milestones
    end

    def call(user_id:, id:)
      @milestones.destroy(user_id:, id:)
    end
  end
end
