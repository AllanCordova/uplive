# frozen_string_literal: true

require "rails_helper"

RSpec.describe Habits::StreakCalculator do
  let(:weekdays) { [ 1, 2, 3, 4, 5 ] } # Mon-Fri
  let(:today) { Date.new(2026, 12, 11) } # Friday

  it "counts consecutive completed scheduled days" do
    completed = [ Date.new(2026, 12, 9), Date.new(2026, 12, 10), Date.new(2026, 12, 11) ]
    met = ->(day) { completed.include?(day) }

    expect(
      described_class.current_streak(
        schedule_days: weekdays,
        completed_dates: completed,
        today:,
        target_met_on: met
      )
    ).to eq(3)
  end

  it "breaks the streak on a missed scheduled day" do
    completed = [ Date.new(2026, 12, 11) ]
    met = ->(day) { completed.include?(day) }

    expect(
      described_class.current_streak(
        schedule_days: weekdays,
        completed_dates: completed,
        today:,
        target_met_on: met
      )
    ).to eq(1)
  end

  it "computes best streak across history" do
    completed = [
      Date.new(2026, 12, 1), Date.new(2026, 12, 2), Date.new(2026, 12, 3),
      Date.new(2026, 12, 8), Date.new(2026, 12, 9)
    ]
    met = ->(day) { completed.include?(day) }

    expect(
      described_class.best_streak(
        schedule_days: weekdays,
        completed_dates: completed,
        today:,
        target_met_on: met
      )
    ).to eq(3)
  end
end
