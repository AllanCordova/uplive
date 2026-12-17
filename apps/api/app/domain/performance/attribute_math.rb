# frozen_string_literal: true

module Performance
  module AttributeMath
    QUIET_DAYS = 14
    RUST_PER_WEEK = 5
    CALORIE_BAND = 0.10

    module_function

    def strength_score(index)
      return 0 if index.to_f <= 0

      [ 100, Math.sqrt(index.to_f / 10).round ].min
    end

    def agility_score(seconds:, milestones:)
      [ 100, ::Performance::SportLevel.for_seconds(seconds) * 10 + milestones.to_i * 5 ].min
    end

    def percent(hits, total)
      return nil if total.to_i <= 0

      (100.0 * hits / total).round
    end

    def blend(*parts)
      present = parts.compact
      return nil if present.empty?

      (present.sum.to_f / present.size).round
    end

    def vitality_hit?(calories:, protein:, calorie_target:, protein_target:)
      low = calorie_target.to_f * (1 - CALORIE_BAND)
      high = calorie_target.to_f * (1 + CALORIE_BAND)
      protein.to_f >= protein_target.to_f && calories.to_f.between?(low, high)
    end

    def days_since(today, last_on)
      return nil if last_on.nil?

      (today - last_on).to_i
    end

    def rust(raw:, days_quiet:)
      peak = raw.to_i
      return peak if days_quiet.nil? || days_quiet <= QUIET_DAYS

      weeks = (days_quiet - QUIET_DAYS) / 7
      floor = (peak / 2.0).round
      [ floor, peak - RUST_PER_WEEK * weeks ].max
    end
  end
end
