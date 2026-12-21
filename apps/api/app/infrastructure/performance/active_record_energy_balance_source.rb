# frozen_string_literal: true

module Performance
  class ActiveRecordEnergyBalanceSource
    include EnergyBalanceSource

    def initialize(settings_repository:)
      @settings_repository = settings_repository
    end

    def load(user_id:, from:, to:)
      EnergyFacts.new(
        eaten_by_date: eaten_by_date(user_id:, from:, to:),
        weights: weights_for(user_id:, to:),
        sessions: sessions_for(user_id:, from:, to:),
        calories_target: NutritionGoal.find_by(user_id:)&.calories_target || 2000,
        settings: @settings_repository.find(user_id:) || SettingsEntity.blank
      )
    end

    private

    def eaten_by_date(user_id:, from:, to:)
      MealEntry.where(user_id:, occurred_on: from..to).group(:occurred_on).sum(:calories)
        .to_h { |date, calories| [ date, calories.to_f.round ] }
    end

    def weights_for(user_id:, to:)
      BodyWeightLog.where(user_id:).where(occurred_on: ..to).order(:occurred_on).map do |log|
        WeightPoint.new(occurred_on: log.occurred_on, weight_kg: log.weight_kg.to_f)
      end
    end

    def sessions_for(user_id:, from:, to:)
      WorkoutSession.where(user_id:, status: "completed", occurred_on: from..to)
        .includes(session_exercises: [ :exercise, :session_sets ])
        .map { |session| map_session(session) }
    end

    def map_session(session)
      SessionInput.new(
        occurred_on: session.occurred_on,
        started_at: session.started_at,
        completed_at: session.completed_at,
        exercises: session.session_exercises.map { |row| map_exercise(row) }
      )
    end

    def map_exercise(row)
      ExerciseInput.new(
        name: row.exercise_name,
        activity_kind: row.exercise&.activity_kind || inferred_kind(row.measure_kind),
        sets: row.session_sets.map { |set| map_set(set) }
      )
    end

    def map_set(set)
      SetInput.new(duration_seconds: set.duration_seconds, intensity: set.intensity, completed: set.completed)
    end

    def inferred_kind(measure_kind)
      measure_kind == "intensity_duration" ? "cardio" : "strength"
    end
  end
end
