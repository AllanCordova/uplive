# frozen_string_literal: true

module Performance
  class ActiveRecordSportMilestoneRepository
    include SportMilestoneRepository

    def list(user_id)
      SportMilestone.where(user_id:).order(:activity_name, :id).map { |row| map(row) }
    end

    def create(user_id:, activity_name:, title:, distance_km:, duration_seconds:)
      record = SportMilestone.create!(
        user_id:, activity_name: activity_name.to_s.strip, title: title.to_s.strip,
        distance_km: distance_km.presence, duration_seconds: duration_seconds.presence, status: "open"
      )
      map(record)
    rescue ActiveRecord::RecordInvalid => error
      raise ValidationError, error.record.errors.full_messages
    end

    def complete(user_id:, id:, completed_on:)
      record = SportMilestone.find_by!(user_id:, id:)
      record.update!(status: "completed", completed_on:) unless record.completed?
      map(record)
    end

    def destroy(user_id:, id:)
      SportMilestone.find_by!(user_id:, id:).destroy!
    end

    private

    def map(record)
      SportMilestoneEntity.new(
        id: record.id,
        activity_name: record.activity_name,
        title: record.title,
        distance_km: record.distance_km&.to_f,
        duration_seconds: record.duration_seconds,
        status: record.status,
        completed_on: record.completed_on
      )
    end
  end
end
