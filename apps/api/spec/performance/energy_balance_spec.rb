# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance energy balance" do
  def set(duration_seconds: nil, intensity: nil, completed: true)
    Performance::SetInput.new(duration_seconds:, intensity:, completed:)
  end

  def exercise(name:, activity_kind:, sets:)
    Performance::ExerciseInput.new(name:, activity_kind:, sets:)
  end

  def session(occurred_on:, started_at:, completed_at:, exercises:)
    Performance::SessionInput.new(occurred_on:, started_at:, completed_at:, exercises:)
  end

  def settings(include_workout: false, sex: "male", age_years: 30, height_cm: 180)
    Performance::SettingsEntity.new(
      sex:, age_years:, height_cm:, include_workout_calories_in_target: include_workout
    )
  end

  let(:day) { Date.new(2026, 12, 15) }
  let(:started) { Time.zone.parse("2026-12-15 18:00") }

  it "estimates a hard run from MET, body weight, and duration" do
    run = session(
      occurred_on: day, started_at: started, completed_at: started + 30.minutes,
      exercises: [ exercise(name: "Running", activity_kind: "cardio", sets: [ set(duration_seconds: 1800, intensity: 8) ]) ]
    )

    expect(Performance::SessionCalorieEstimate.kcal(session: run, weight_kg: 80)).to eq(512)
  end

  it "estimates strength from capped session duration, not volume" do
    lift = session(
      occurred_on: day, started_at: started, completed_at: started + 5.hours,
      exercises: [ exercise(name: "Bench Press", activity_kind: "strength", sets: [ set ]) ]
    )

    expect(Performance::SessionCalorieEstimate.kcal(session: lift, weight_kg: 80)).to eq(840)
    expect(Performance::SessionCalorieEstimate.kcal(session: lift, weight_kg: nil)).to be_nil
  end

  it "builds a week with basal, an optional target bump, and a missing-weight note" do
    run = session(
      occurred_on: day, started_at: started, completed_at: started + 30.minutes,
      exercises: [ exercise(name: "Running", activity_kind: "cardio", sets: [ set(duration_seconds: 1800, intensity: 8) ]) ]
    )
    facts = Performance::EnergyFacts.new(
      eaten_by_date: { day => 400 },
      weights: [ Performance::WeightPoint.new(occurred_on: day, weight_kg: 80) ],
      sessions: [ run ],
      calories_target: 2000,
      settings: settings
    )

    result = Performance::EnergyBalance.build(from: day, to: day, facts:)
    balance = result.days.first

    expect(balance.basal_kcal).to eq(1780)
    expect(balance.workout_kcal).to eq(512)
    expect(balance.spent_kcal).to eq(2292)
    expect(balance.balance_kcal).to eq(400 - 2292)
    expect(balance.displayed_calories_target).to eq(2000)

    bumped = Performance::EnergyBalance.build(from: day, to: day, facts: facts.with(settings: settings(include_workout: true)))
    expect(bumped.days.first.displayed_calories_target).to eq(2512)

    missing = Performance::EnergyBalance.build(
      from: day, to: day,
      facts: facts.with(weights: [], settings: settings(sex: nil, age_years: nil, height_cm: nil))
    )
    expect(missing.days.first.workout_note).to eq("missing_weight")
    expect(missing.days.first.basal_kcal).to be_nil
    expect(missing.notes).to eq([ "missing_body_profile" ])
  end

  it "does not project basal calories onto days after today" do
    facts = Performance::EnergyFacts.new(
      eaten_by_date: {},
      weights: [ Performance::WeightPoint.new(occurred_on: day, weight_kg: 80) ],
      sessions: [],
      calories_target: 2000,
      settings: settings
    )

    result = Performance::EnergyBalance.build(from: day, to: day + 1, facts:, through: day)

    expect(result.days.first.basal_kcal).to eq(1780)
    expect(result.days.last.spent_kcal).to eq(0)
  end
end
