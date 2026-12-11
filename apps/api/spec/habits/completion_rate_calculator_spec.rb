# frozen_string_literal: true

require "rails_helper"

RSpec.describe Habits::CompletionRateCalculator do
  let(:today) { Date.new(2026, 12, 11) }

  it "returns the share of scheduled days completed" do
    rate = described_class.call(
      schedule_days: [ 1, 2, 3, 4, 5 ],
      completed_dates: [
        Date.new(2026, 12, 8),
        Date.new(2026, 12, 9),
        Date.new(2026, 12, 10)
      ],
      from: Date.new(2026, 12, 8),
      to: today,
      today:
    )
    # Mon–Thu scheduled in window (8–11): 8,9,10,11 → 3 of 4 completed
    expect(rate).to eq(0.75)
  end

  it "returns 0 when nothing was scheduled" do
    rate = described_class.call(
      schedule_days: [ 0 ],
      completed_dates: [],
      from: Date.new(2026, 12, 8),
      to: Date.new(2026, 12, 10),
      today:
    )
    expect(rate).to eq(0.0)
  end
end
