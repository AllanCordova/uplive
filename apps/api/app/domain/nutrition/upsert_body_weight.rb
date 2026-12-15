# frozen_string_literal: true

module Nutrition
  class UpsertBodyWeight
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, occurred_on:, weight_kg:, notes: nil)
      date = parse_date(occurred_on)
      weight = weight_kg.to_f
      raise ValidationError, [ "Weight must be between 20 and 400 kg" ] unless weight > 20 && weight <= 400

      @repository.upsert_body_weight(
        user_id:,
        occurred_on: date,
        weight_kg: weight.round(2),
        notes: notes.to_s.strip.presence
      )
    end

    private

    def parse_date(raw)
      return raw if raw.is_a?(Date)

      Date.iso8601(raw.to_s)
    rescue ArgumentError, Date::Error
      raise ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
    end
  end
end
