# frozen_string_literal: true

require "rails_helper"

RSpec.describe Performance::LifeAttributes do
  let(:today) { Date.new(2026, 12, 16) }

  def facts(**overrides)
    Performance::LifeFacts.new(
      today:, strength_index: 0, strength_last_on: nil, practice_seconds: 0, milestones: 0,
      agility_last_on: nil, nutrition_percent: nil, linked_habit_percent: nil, vitality_last_on: nil,
      habit_percent: nil, task_percent: nil, discipline_last_on: nil, **overrides
    )
  end

  def score(key, **overrides)
    described_class.build(facts(**overrides)).find { |row| row[:key] == key }[:score]
  end

  it "scales strength with the square root and caps agility with milestones" do
    expect(score("strength", strength_index: 500)).to eq(7)
    expect(score("agility", practice_seconds: 18 * 3600, milestones: 2)).to eq(50)
    expect(score("agility", practice_seconds: 100 * 3600, milestones: 3)).to eq(100)
  end

  it "averages vitality with linked habits and skips a side that has no data" do
    expect(score("vitality", nutrition_percent: 50, linked_habit_percent: 100)).to eq(75)
    expect(score("vitality", nutrition_percent: 50)).to eq(50)
    expect(score("discipline", habit_percent: 100)).to eq(100)
    expect(score("vitality")).to be_nil
  end

  it "subtracts 5 points per week after 14 quiet days and stops at half the peak" do
    expect(score("strength", strength_index: 10_000, strength_last_on: today - 14)).to eq(32)
    expect(score("strength", strength_index: 10_000, strength_last_on: today - 21)).to eq(27)
    expect(score("strength", strength_index: 10_000, strength_last_on: today - 80)).to eq(16)
  end

  it "leaves intellect locked" do
    intellect = described_class.build(facts).find { |row| row[:key] == "intellect" }
    expect(intellect[:locked]).to eq(true)
    expect(intellect[:score]).to be_nil
  end

  it "counts a habit only on a scheduled day after it was created" do
    measured = Performance::HabitWindow.measure(
      habits: [ { id: 1, schedule_days: [ today.wday ], target: 1, created_on: today } ],
      check_ins: [ { habit_id: 1, occurred_on: today, count: 1 } ],
      from: today - 6, through: today
    )
    expect(measured[:percent]).to eq(100)
  end

  it "accepts a nutrition day inside 10 percent of the calorie target" do
    hit = Performance::NutritionWindow.measure(
      days: [ { occurred_on: today, calories: 2100, protein: 150 }, { occurred_on: today - 1, calories: 1000, protein: 150 } ],
      calorie_target: 2000, protein_target: 150
    )
    expect(hit[:percent]).to eq(50)
  end
end
