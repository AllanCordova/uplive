# frozen_string_literal: true

module Performance
  EnergyFacts = Data.define(:eaten_by_date, :weights, :sessions, :calories_target, :settings)
end
