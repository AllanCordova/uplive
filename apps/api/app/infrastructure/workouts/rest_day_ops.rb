# frozen_string_literal: true

module Workouts
  module RestDayOps
    def list_rest_days(user_id:)
      WorkoutRestDay.where(user_id:).order(:occurred_on).map { |row| RestDayEntity.new(occurred_on: row.occurred_on) }
    end

    def set_rest_day(user_id:, occurred_on:, rest:)
      day = occurred_on.is_a?(Date) ? occurred_on : Date.iso8601(occurred_on.to_s)
      raise ValidationError, [ "Cannot mark rest on a future date" ] if day > Date.current

      if rest
        raise ValidationError, [ "A completed session already exists on this date" ] if completed_session_on?(user_id, day)

        record = WorkoutRestDay.find_or_initialize_by(user_id:, occurred_on: day)
        raise ValidationError, record.errors.full_messages unless record.save
      else
        WorkoutRestDay.where(user_id:, occurred_on: day).delete_all
      end
      list_rest_days(user_id:)
    rescue ArgumentError, Date::Error
      raise ValidationError, [ "Invalid occurred_on" ]
    end

    def clear_rest_day!(user_id:, occurred_on:)
      WorkoutRestDay.where(user_id:, occurred_on:).delete_all
    end

    private

    def completed_session_on?(user_id, day)
      WorkoutSession.where(user_id:, occurred_on: day, status: "completed").exists?
    end
  end
end
