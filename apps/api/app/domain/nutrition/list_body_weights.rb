# frozen_string_literal: true

module Nutrition
  class ListBodyWeights
    DEFAULT_DAYS = 90
    MAX_DAYS = 365

    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, days: DEFAULT_DAYS, end_date: Date.current)
      window = (days || DEFAULT_DAYS).to_i.clamp(7, MAX_DAYS)
      start_date = end_date - (window - 1)
      # Pull an extra 30-day warmup window so EMA trend starts smoothly at start_date.
      logs = @repository.list_body_weights(user_id:, start_date: start_date - 30, end_date:)
      WeightTrendCalculator.apply(logs).select { |log| log.occurred_on >= start_date }
    end
  end
end
