# frozen_string_literal: true

module Workouts
  module StarterSportCatalog
    ENTRIES = [
      { name: "Soccer", description: "Play or train soccer. Log how hard the session felt and how long you played." },
      { name: "Basketball", description: "Play or train basketball. Log intensity and total time on court." },
      { name: "Tennis", description: "Play tennis singles or doubles. Log intensity and match or practice time." },
      { name: "Volleyball", description: "Play indoor or beach volleyball. Log intensity and time in play." },
      { name: "Badminton", description: "Play badminton singles or doubles. Log intensity and session time." },
      { name: "Table Tennis", description: "Play table tennis. Log intensity and time at the table." },
      { name: "Cricket", description: "Play or train cricket. Log intensity and time batting, bowling, or fielding." },
      { name: "Baseball", description: "Play or train baseball. Log intensity and time in the game or practice." },
      { name: "Golf", description: "Play or practice golf. Walking the course counts; log intensity and time." },
      { name: "Rugby", description: "Play or train rugby. Log intensity and total session time." }
    ].map do |entry|
      entry.merge(activity_kind: "sport", measure_kind: "intensity_duration", muscle_group: "other")
    end.freeze
  end
end
