# frozen_string_literal: true

module Performance
  class ActiveRecordSportPracticeSource
    include SportPracticeSource

    def initialize(milestones:)
      @milestones = milestones
    end

    def load(user_id:)
      {
        entries: practice_entries(user_id),
        milestones: @milestones.list(user_id),
        activity_names: activity_names(user_id)
      }
    end

    private

    def activity_names(user_id)
      Exercise.where(user_id:, activity_kind: %w[cardio sport], archived: false).order(:name).pluck(:name)
    end

    def practice_entries(user_id)
      WorkoutSession.where(user_id:, status: "completed")
        .includes(session_exercises: %i[exercise session_sets]).flat_map do |session|
          session.session_exercises.filter_map { |exercise| entry_for(session, exercise) }
        end
    end

    def entry_for(session, exercise)
      return unless practice?(exercise)

      sets = exercise.session_sets.select(&:completed)
      seconds = sets.sum { |set| set.duration_seconds.to_i }
      distance = sets.sum { |set| set.distance_km.to_f }
      return if seconds <= 0 && distance <= 0

      {
        name: exercise.exercise_name,
        session_id: session.id,
        duration_seconds: seconds,
        distance_km: distance,
        occurred_on: session.occurred_on
      }
    end

    def practice?(exercise)
      kind = exercise.exercise&.activity_kind
      return %w[cardio sport].include?(kind) if kind.present?

      %w[duration intensity_duration].include?(exercise.measure_kind)
    end
  end
end
