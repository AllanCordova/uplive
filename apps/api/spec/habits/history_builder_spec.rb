# frozen_string_literal: true

require "rails_helper"

RSpec.describe Habits::HistoryBuilder do
  let(:today) { Date.new(2026, 12, 11) } # Friday

  it "marks scheduled days completed, missed, pending, upcoming, or skipped" do
    days = described_class.build(
      schedule_days: [ 5 ], # Friday
      completed_dates: [ Date.new(2026, 11, 27) ],
      from: Date.new(2026, 12, 4),
      to: Date.new(2026, 12, 18),
      today:
    )

    by_date = days.index_by { |day| day[:date] }
    expect(by_date[Date.new(2026, 12, 4)][:status]).to eq("missed")
    expect(by_date[Date.new(2026, 12, 5)][:status]).to eq("skipped")
    expect(by_date[Date.new(2026, 12, 11)][:status]).to eq("pending")
    expect(by_date[Date.new(2026, 12, 18)][:status]).to eq("upcoming")
    expect(described_class.status_for(
      Date.new(2026, 11, 27), [ 5 ], Set[Date.new(2026, 11, 27)], today
    )).to eq("completed")
  end
end
