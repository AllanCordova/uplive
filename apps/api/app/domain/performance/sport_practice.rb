# frozen_string_literal: true

module Performance
  class SportPractice
    def self.build(entries:, milestones:)
      grouped = entries.group_by { |entry| entry.fetch(:name) }
      { activities: grouped.keys.sort.map { |name| activity(name, grouped.fetch(name), milestones) } }
    end

    def self.activity(name, entries, milestones)
      seconds = entries.sum { |entry| entry.fetch(:duration_seconds).to_i }
      own = milestones.select { |milestone| milestone.activity_name == name }
      {
        name:,
        hours: (seconds / 3600.0).round(2),
        level: SportLevel.for_seconds(seconds),
        sessions: session_rows(entries),
        milestones: own.map(&:as_json)
      }
    end

    def self.session_rows(entries)
      entries.map do |entry|
        {
          id: entry.fetch(:session_id),
          occurred_on: entry.fetch(:occurred_on).iso8601,
          duration_seconds: entry.fetch(:duration_seconds).to_i,
          distance_km: entry.fetch(:distance_km).to_f
        }
      end.sort_by { |row| row[:occurred_on] }.reverse
    end
    private_class_method :activity, :session_rows
  end
end
