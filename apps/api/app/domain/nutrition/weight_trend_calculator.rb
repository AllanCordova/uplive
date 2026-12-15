# frozen_string_literal: true

module Nutrition
  # Computes an exponential moving average (EMA) trend over chronological weight logs.
  # Smoothing decays across gaps so single-day water fluctuations do not distort progress.
  module WeightTrendCalculator
    DAILY_ALPHA = 0.15
    MAX_GAP_DAYS = 14

    module_function

    def apply(logs)
      ordered = logs.sort_by(&:occurred_on)
      trend = nil
      previous_date = nil

      ordered.map do |log|
        weight = log.weight_kg.to_f
        if trend.nil?
          trend = weight
        else
          gap_days = (log.occurred_on - previous_date).to_i.clamp(1, MAX_GAP_DAYS)
          alpha = 1.0 - ((1.0 - DAILY_ALPHA)**gap_days)
          trend += alpha * (weight - trend)
        end
        previous_date = log.occurred_on

        rounded_trend = trend.round(2)
        log.with(
          trend_kg: rounded_trend,
          delta_from_trend_kg: (weight - rounded_trend).round(2)
        )
      end
    end
  end
end
