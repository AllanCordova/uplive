# frozen_string_literal: true

module Performance
  class SessionCalorieEstimate
    MAX_HOURS = 3.0

    def self.kcal(session:, weight_kg:)
      return nil unless weight_kg&.positive?

      parts = capped(components(session))
      return 0 if parts.empty?

      parts.sum { |part| part[:met] * weight_kg * part[:hours] }.round
    end

    def self.components(session)
      timed = timed_cardio_parts(session)
      return clock_cardio(session) if timed.empty? && cardio?(session)

      cardio_hours = timed.sum { |part| part[:hours] }
      parts = timed
      strength = strength_hours(session, cardio_hours)
      parts << { hours: strength, met: MetTable::STRENGTH } if strength.positive?
      parts
    end

    def self.timed_cardio_parts(session)
      session.exercises.filter_map do |exercise|
        next if exercise.activity_kind == "strength"

        seconds = exercise.sets.sum { |set| set.completed ? set.duration_seconds.to_i : 0 }
        next unless seconds.positive?

        { hours: seconds / 3600.0, met: met_for(exercise) }
      end
    end

    def self.clock_cardio(session)
      hours = clock_hours(session)
      return [] unless hours.positive?

      [ { hours:, met: average_met(session.exercises.reject { |exercise| exercise.activity_kind == "strength" }) } ]
    end

    def self.strength_hours(session, cardio_hours)
      return 0 unless session.exercises.any? { |exercise| exercise.activity_kind == "strength" }

      clock = clock_hours(session)
      return 0 unless clock.positive?

      [ clock - cardio_hours, 0 ].max
    end

    def self.clock_hours(session)
      return 0 if session.started_at.nil? || session.completed_at.nil?

      seconds = session.completed_at - session.started_at
      return 0 unless seconds.positive?

      [ seconds / 3600.0, MAX_HOURS ].min
    end

    def self.capped(parts)
      total = parts.sum { |part| part[:hours] }
      return parts if total <= MAX_HOURS || total <= 0

      scale = MAX_HOURS / total
      parts.map { |part| part.merge(hours: part[:hours] * scale) }
    end

    def self.cardio?(session)
      session.exercises.any? { |exercise| exercise.activity_kind != "strength" }
    end

    def self.met_for(exercise)
      MetTable.met(name: exercise.name, activity_kind: exercise.activity_kind, intensity: average_intensity(exercise))
    end

    def self.average_met(exercises)
      mets = exercises.map { |exercise| met_for(exercise) }
      return MetTable::DEFAULT_CARDIO[1] if mets.empty?

      mets.sum / mets.size
    end

    def self.average_intensity(exercise)
      values = exercise.sets.filter_map { |set| set.intensity if set.completed && set.intensity }
      return nil if values.empty?

      (values.sum.to_f / values.size).round
    end
    private_class_method :components, :timed_cardio_parts, :clock_cardio, :strength_hours,
      :clock_hours, :capped, :cardio?, :met_for, :average_met, :average_intensity
  end
end
