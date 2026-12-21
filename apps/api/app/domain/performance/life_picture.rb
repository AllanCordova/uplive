# frozen_string_literal: true

module Performance
  class LifePicture
    def self.assemble(season:, today:, attributes:, habit_ids:, past_seasons:)
      day = (today - season.started_on).to_i + 1
      {
        today: today.iso8601,
        season: {
          id: season.id, name: season.name, started_on: season.started_on.iso8601,
          ends_on: season.ends_on.iso8601, length_days: season.length_days,
          status: season.status, day_number: day
        },
        attributes:,
        vitality_habit_ids: habit_ids,
        past_seasons: past_seasons.map { |row| past_json(row) }
      }
    end

    def self.past_json(row)
      {
        id: row.id, name: row.name, started_on: row.started_on.iso8601, closed_on: row.closed_on.iso8601,
        strength: row.strength, agility: row.agility, vitality: row.vitality, discipline: row.discipline,
        strength_rise: row.strength_rise, agility_rise: row.agility_rise,
        vitality_rise: row.vitality_rise, discipline_rise: row.discipline_rise
      }
    end
  end
end
