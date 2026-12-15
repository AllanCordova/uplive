# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance strength progress" do
  def strength_set(weight: 100, reps: 5, completed: true)
    Performance::StrengthSet.new(weight:, reps:, completed:)
  end

  def lift(name: "Bench Press", muscle_group: "chest", sets: [ strength_set ], activity_kind: "strength")
    Performance::StrengthExercise.new(name:, activity_kind:, muscle_group:, sets:)
  end

  def workout(id:, on:, exercises:)
    Performance::StrengthSession.new(id:, occurred_on: on, completed_at: Time.utc(on.year, on.month, on.day, 18), exercises:)
  end

  def progress(sessions:, protein: {}, target: 150, through: Date.new(2026, 12, 15))
    facts = Performance::StrengthFacts.new(sessions:, protein_by_date: protein, protein_target_g: target)
    Performance::StrengthProgress.build(facts:, through:)
  end

  it "scores loaded volume and ignores reps-only and cardio work" do
    today = Date.new(2026, 12, 15)
    result = progress(sessions: [
      workout(id: 1, on: today, exercises: [
        lift(sets: [ strength_set(weight: 100, reps: 5), strength_set(weight: nil, reps: 10) ]),
        lift(name: "Running", activity_kind: "cardio", muscle_group: "other", sets: [ strength_set ])
      ])
    ])

    expect(result).to include(score: 500, volume_load: 500.0, progression_hits: 0, protein_bonus_days: 0)
    expect(result[:muscles]).to include("chest" => "low", "back" => "neutral")
  end

  it "counts a heavier load or more reps at the same load, then applies the protein bonus once" do
    today = Date.new(2026, 12, 15)
    earlier = today - 40
    result = progress(
      sessions: [
        workout(id: 1, on: earlier, exercises: [ lift(sets: [ strength_set(weight: 100, reps: 5) ]) ]),
        workout(id: 2, on: today, exercises: [ lift(sets: [ strength_set(weight: 100, reps: 6) ]) ])
      ],
      protein: { today => 150 }
    )

    expect(result[:days]).to eq([
      { date: "2026-12-15", volume_load: 600.0, progression_hits: 1, protein_met: true, score: 770 }
    ])
    expect(result[:score]).to eq(770)
    expect(result[:protein_bonus_days]).to eq(1)
  end

  it "treats a heavier weight as progress even with fewer reps, and a repeat as no progress" do
    today = Date.new(2026, 12, 15)
    heavier = progress(sessions: [
      workout(id: 1, on: today - 1, exercises: [ lift(sets: [ strength_set(weight: 100, reps: 5) ]) ]),
      workout(id: 2, on: today, exercises: [ lift(sets: [ strength_set(weight: 102.5, reps: 3) ]) ])
    ])
    repeat = progress(sessions: [
      workout(id: 1, on: today - 1, exercises: [ lift(sets: [ strength_set ]) ]),
      workout(id: 2, on: today, exercises: [ lift ])
    ])

    expect(heavier[:progression_hits]).to eq(1)
    expect(repeat[:progression_hits]).to eq(0)
  end

  it "colors the last seven days of completed sets and leaves other groups unpainted" do
    today = Date.new(2026, 12, 15)
    sets = Array.new(8) { strength_set(weight: 20, reps: 10) }
    old = Array.new(8) { strength_set }
    result = progress(sessions: [
      workout(id: 1, on: today - 10, exercises: [ lift(muscle_group: "back", sets: old) ]),
      workout(id: 2, on: today, exercises: [
        lift(sets:),
        lift(name: "Curl", muscle_group: "arms", sets: Array.new(4) { strength_set(weight: 10, reps: 10) }),
        lift(name: "Carry", muscle_group: "other", sets: Array.new(8) { strength_set })
      ])
    ])

    expect(result[:muscles]).to eq(
      "chest" => "high",
      "back" => "neutral",
      "shoulders" => "neutral",
      "arms" => "mid",
      "legs" => "neutral",
      "core" => "neutral"
    )
  end
end
