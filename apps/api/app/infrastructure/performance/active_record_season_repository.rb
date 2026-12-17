# frozen_string_literal: true

module Performance
  class ActiveRecordSeasonRepository
    include SeasonRepository

    def ensure_active(user_id:, today:)
      record = PerformanceSeason.find_by(user_id:, status: "active")
      record ||= open_season(user_id:, today:)
      snapshot(record)
    rescue ActiveRecord::RecordNotUnique
      snapshot(PerformanceSeason.find_by!(user_id:, status: "active"))
    end

    def past_seasons(user_id:)
      PerformanceSeason.where(user_id:, status: "closed").includes(:season_report).order(closed_on: :desc, id: :desc).map do |season|
        report = season.season_report
        ::Performance::PastSeason.new(
          id: season.id, name: season.name, started_on: season.started_on, closed_on: season.closed_on,
          strength: report&.strength, agility: report&.agility, vitality: report&.vitality, discipline: report&.discipline,
          strength_rise: report&.strength_rise, agility_rise: report&.agility_rise,
          vitality_rise: report&.vitality_rise, discipline_rise: report&.discipline_rise
        )
      end
    end

    def rename(user_id:, id:, name:)
      record = PerformanceSeason.find_by!(user_id:, id:, status: "active")
      record.update!(name:)
      snapshot(record)
    rescue ActiveRecord::RecordInvalid => error
      raise ::Performance::ValidationError, error.record.errors.full_messages
    end

    def close(user_id:, id:, closed_on:, report:)
      PerformanceSeason.transaction do
        season = PerformanceSeason.find_by!(user_id:, id:, status: "active")
        season.update!(status: "closed", closed_on:)
        season.create_season_report!(report)
        snapshot(open_season(user_id:, today: closed_on))
      end
    end

    def vitality_habit_ids(user_id:)
      VitalityHabitLink.where(user_id:).order(:habit_id).pluck(:habit_id)
    end

    def replace_vitality_habits(user_id:, habit_ids:)
      ids = Array(habit_ids).map(&:to_i).uniq
      raise ::Performance::ValidationError, [ "Unknown habit" ] if Habit.where(user_id:, id: ids).count != ids.size

      VitalityHabitLink.transaction do
        VitalityHabitLink.where(user_id:).where.not(habit_id: ids).delete_all
        ids.each { |habit_id| VitalityHabitLink.find_or_create_by!(user_id:, habit_id:) }
      end
      ids
    end

    private

    def open_season(user_id:, today:)
      number = PerformanceSeason.where(user_id:).count + 1
      PerformanceSeason.create!(
        user_id:, name: "Season #{number}", started_on: today, length_days: PerformanceSeason::LENGTH_DAYS, status: "active"
      )
    end

    def snapshot(record)
      ::Performance::SeasonSnapshot.new(
        id: record.id, name: record.name, started_on: record.started_on,
        length_days: record.length_days, status: record.status, closed_on: record.closed_on
      )
    end
  end
end
