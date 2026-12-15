# frozen_string_literal: true

module Nutrition
  class ActiveRecordBodyWeightRepository
    include BodyWeightRepository

    def list_body_weights(user_id:, start_date: nil, end_date: nil)
      scope = BodyWeightLog.where(user_id:).chronological
      scope = scope.where("occurred_on >= ?", start_date) if start_date
      scope = scope.where("occurred_on <= ?", end_date) if end_date
      scope.map { |row| to_entity(row) }
    end

    def upsert_body_weight(user_id:, occurred_on:, weight_kg:, notes: nil)
      record = BodyWeightLog.find_or_initialize_by(user_id:, occurred_on:)
      record.assign_attributes(weight_kg:, notes:)
      raise ValidationError, record.errors.full_messages unless record.save

      to_entity(record)
    end

    def delete_body_weight(user_id:, occurred_on:)
      record = BodyWeightLog.find_by!(user_id:, occurred_on:)
      record.destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find BodyWeightLog for '#{occurred_on}'"
    end

    private

    def to_entity(row)
      BodyWeightLogEntity.new(
        id: row.id,
        occurred_on: row.occurred_on,
        weight_kg: row.weight_kg,
        notes: row.notes,
        trend_kg: nil,
        delta_from_trend_kg: nil,
        created_at: row.created_at,
        updated_at: row.updated_at
      )
    end
  end
end
