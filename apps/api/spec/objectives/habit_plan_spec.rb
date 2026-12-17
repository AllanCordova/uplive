# frozen_string_literal: true

require "rails_helper"

RSpec.describe Objectives::HabitPlan do
  it "turns a water offer into a countable habit and stores minutes on the description" do
    habits = described_class.build([
      { offer_id: "water", schedule_days: [ 1, 2, 3 ], target_per_day: 6 },
      { offer_id: "study", minutes: 25, note: "Quiet hour" }
    ])

    water = habits.find { |habit| habit[:title] == "Drink water, keep healthy" }
    study = habits.find { |habit| habit[:title] == "It's time to study." }

    expect(water).to include(target_per_day: 6, schedule_days: [ 1, 2, 3 ], category: "health")
    expect(water[:description]).to be_nil
    expect(study[:description]).to eq("About 25 minutes a day. Quiet hour")
    expect(study[:schedule_days]).to eq([ 1, 2, 3, 4, 5 ])
    expect(study[:target_per_day]).to eq(1)
  end

  it "stores a water goal in liters as quarter-liter check-ins" do
    habits = described_class.build([ { offer_id: "water", liters: 2.5 } ])

    expect(habits.first).to include(target_per_day: 10, description: "2.5 L a day.")
  end

  it "keeps a study block longer than half an hour" do
    habits = described_class.build([ { offer_id: "study", minutes: 150 } ])

    expect(habits.first[:description]).to eq("About 2 hours 30 minutes a day.")
  end

  it "drops an unknown offer" do
    expect(described_class.build([ { offer_id: "flying" } ])).to eq([])
  end
end
