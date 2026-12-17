# frozen_string_literal: true

module Performance
  PastSeason = Data.define(
    :id, :name, :started_on, :closed_on, :strength, :agility, :vitality, :discipline,
    :strength_rise, :agility_rise, :vitality_rise, :discipline_rise
  )
end
