# frozen_string_literal: true

module Performance
  class CompleteSportMilestone
    def initialize(milestones:)
      @milestones = milestones
    end

    def call(user_id:, id:, completed_on:)
      @milestones.complete(user_id:, id:, completed_on:)
    end
  end
end
