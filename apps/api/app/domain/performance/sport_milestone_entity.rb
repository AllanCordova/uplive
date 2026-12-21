# frozen_string_literal: true

module Performance
  SportMilestoneEntity = Data.define(
    :id, :activity_name, :title, :distance_km, :duration_seconds, :status, :completed_on
  ) do
    def as_json(*)
      {
        id:,
        activity_name:,
        title:,
        distance_km: distance_km&.to_f,
        duration_seconds:,
        status:,
        completed_on: completed_on&.iso8601
      }
    end
  end
end
