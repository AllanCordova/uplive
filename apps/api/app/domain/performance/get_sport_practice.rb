# frozen_string_literal: true

module Performance
  class GetSportPractice
    def initialize(source:, milestones:)
      @source = source
      @milestones = milestones
    end

    def call(user_id:)
      loaded = @source.load(user_id:)
      milestones = ApplyWorkoutMilestones.call(
        entries: loaded.fetch(:entries),
        milestones: loaded.fetch(:milestones),
        complete: ->(id, completed_on) { @milestones.complete(user_id:, id:, completed_on:) }
      )
      SportPractice.build(entries: loaded.fetch(:entries), milestones:)
        .merge(activity_names: loaded.fetch(:activity_names))
    end
  end
end
