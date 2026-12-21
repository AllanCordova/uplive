# frozen_string_literal: true

module Performance
  class ActiveRecordStrengthSource
    include StrengthSource

    def load(user_id:, through:, from: nil)
      window_from = from || (through - (StrengthProgress::WINDOW_DAYS - 1))
      StrengthFacts.new(
        sessions: sessions_for(user_id:, through:),
        protein_by_date: protein_by_date(user_id:, from: window_from, through:),
        protein_target_g: NutritionGoal.find_by(user_id:)&.protein_target_g&.to_f || 150
      )
    end

    private

    def protein_by_date(user_id:, from:, through:)
      MealEntry.where(user_id:, occurred_on: from..through).group(:occurred_on).sum(:protein_g)
        .to_h { |date, grams| [ date, grams.to_f ] }
    end

    def sessions_for(user_id:, through:)
      WorkoutSession.where(user_id:, status: "completed").where(occurred_on: ..through)
        .includes(session_exercises: [ :exercise, :session_sets ])
        .order(:occurred_on, :completed_at, :id)
        .map { |session| map_session(session) }
    end

    def map_session(session)
      StrengthSession.new(
        id: session.id,
        occurred_on: session.occurred_on,
        completed_at: session.completed_at,
        exercises: session.session_exercises.map { |row| map_exercise(row) }
      )
    end

    def map_exercise(row)
      StrengthExercise.new(
        name: row.exercise_name,
        activity_kind: row.exercise&.activity_kind || inferred_kind(row.measure_kind),
        muscle_group: row.exercise&.muscle_group || "other",
        sets: row.session_sets.map { |set| map_set(set) }
      )
    end

    def map_set(set)
      StrengthSet.new(weight: set.weight&.to_f, reps: set.reps, completed: set.completed)
    end

    def inferred_kind(measure_kind)
      measure_kind == "intensity_duration" ? "cardio" : "strength"
    end
  end
end
