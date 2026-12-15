# frozen_string_literal: true

module Nutrition
  BodyWeightLogEntity = Data.define(
    :id, :occurred_on, :weight_kg, :notes,
    :trend_kg, :delta_from_trend_kg, :created_at, :updated_at
  ) do
    def as_json(*)
      {
        id:,
        occurred_on: occurred_on.iso8601,
        weight_kg: weight_kg.to_f,
        notes:,
        trend_kg: trend_kg&.to_f,
        delta_from_trend_kg: delta_from_trend_kg&.to_f,
        created_at:,
        updated_at:
      }
    end
  end
end
