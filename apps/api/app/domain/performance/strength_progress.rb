# frozen_string_literal: true

module Performance
  class StrengthProgress
    WINDOW_DAYS = 28
    MUSCLE_DAYS = 7
    HIT_POINTS = 100
    PROTEIN_MULTIPLIER = 1.1
    REGIONS = %w[chest back shoulders arms legs core].freeze

    def self.build(facts:, through:, from: nil)
      new(facts:, through:, from:).as_json
    end

    def initialize(facts:, through:, from: nil)
      @facts = facts
      @through = through
      @from = from || (through - (WINDOW_DAYS - 1))
      @muscle_from = through - (MUSCLE_DAYS - 1)
    end

    def as_json
      days = scored_days
      {
        from: @from.iso8601,
        to: @through.iso8601,
        score: days.sum { |day| day[:score] },
        volume_load: days.sum { |day| day[:volume_load] }.round(1),
        progression_hits: days.sum { |day| day[:progression_hits] },
        protein_bonus_days: days.count { |day| day[:protein_met] },
        days:,
        muscles: muscle_levels,
        muscle_sets: REGIONS.index_with { |region| muscle_counts[region] }
      }
    end

    private

    def scored_days
      worked.sort_by { |date, _bucket| date }.map { |date, bucket| day_json(date, bucket) }
    end

    def worked
      totals = Hash.new { |hash, date| hash[date] = { volume: 0.0, hits: 0 } }
      last_best = {}
      ordered_sessions.each do |session|
        in_window = session.occurred_on.between?(@from, @through)
        strength_sets(session).each do |name, sets|
          best = best_set(sets)
          hit = progressed?(best, last_best[name])
          last_best[name] = best
          next unless in_window

          totals[session.occurred_on][:volume] += volume_of(sets)
          totals[session.occurred_on][:hits] += 1 if hit
        end
      end
      totals.select { |_date, bucket| bucket[:volume].positive? || bucket[:hits].positive? }
    end

    def day_json(date, bucket)
      met = @facts.protein_by_date.fetch(date, 0).to_f >= @facts.protein_target_g.to_f
      raw = bucket[:volume] + (bucket[:hits] * HIT_POINTS)
      {
        date: date.iso8601,
        volume_load: bucket[:volume].round(1),
        progression_hits: bucket[:hits],
        protein_met: met,
        score: (raw * (met ? PROTEIN_MULTIPLIER : 1.0)).round
      }
    end

    def muscle_counts
      @muscle_counts ||= begin
        counts = Hash.new(0)
        ordered_sessions.each do |session|
          next unless session.occurred_on.between?(@muscle_from, @through)

          session.exercises.each do |exercise|
            next unless exercise.activity_kind == "strength" && REGIONS.include?(exercise.muscle_group)

            counts[exercise.muscle_group] += exercise.sets.count(&:completed)
          end
        end
        counts
      end
    end

    def muscle_levels
      REGIONS.index_with { |region| level_for(muscle_counts[region]) }
    end

    def ordered_sessions
      @ordered_sessions ||= @facts.sessions.sort_by { |session| [ session.occurred_on, session.completed_at, session.id ] }
    end

    def strength_sets(session)
      groups = Hash.new { |hash, name| hash[name] = [] }
      session.exercises.each do |exercise|
        groups[exercise.name].concat(exercise.sets) if exercise.activity_kind == "strength"
      end
      groups
    end

    def volume_of(sets)
      sets.sum { |set| loaded?(set) ? set.weight.to_f * set.reps : 0 }
    end

    def best_set(sets)
      sets.select { |set| loaded?(set) }.max_by { |set| [ set.weight.to_f, set.reps ] }
    end

    def loaded?(set)
      set.completed && set.weight.to_f.positive? && set.reps.to_i.positive?
    end

    def progressed?(current, previous)
      return false if current.nil? || previous.nil?

      current.weight.to_f > previous.weight.to_f ||
        (current.weight.to_f == previous.weight.to_f && current.reps > previous.reps)
    end

    def level_for(sets)
      return "neutral" if sets <= 0
      return "low" if sets <= 3
      return "mid" if sets <= 7

      "high"
    end
  end
end
