# frozen_string_literal: true

require "rails_helper"

RSpec.describe Objectives::RoutinePlan do
  ExerciseRef = Struct.new(:id, :name, :muscle_group, :measure_kind, keyword_init: true)

  def library
    rows = [
      [ "Bench Press", "chest", "weight_reps" ],
      [ "Incline Dumbbell Press", "chest", "weight_reps" ],
      [ "Overhead Press", "shoulders", "weight_reps" ],
      [ "Lateral Raise", "shoulders", "weight_reps" ],
      [ "Face Pull", "shoulders", "weight_reps" ],
      [ "Lat Pulldown", "back", "weight_reps" ],
      [ "Barbell Row", "back", "weight_reps" ],
      [ "Pull-Up", "back", "reps_only" ],
      [ "Squat", "legs", "weight_reps" ],
      [ "Romanian Deadlift", "legs", "weight_reps" ],
      [ "Leg Press", "legs", "weight_reps" ],
      [ "Walking Lunge", "legs", "weight_reps" ],
      [ "Leg Curl", "legs", "weight_reps" ],
      [ "Calf Raise", "legs", "weight_reps" ],
      [ "Dumbbell Curl", "arms", "weight_reps" ],
      [ "Triceps Pushdown", "arms", "weight_reps" ],
      [ "Plank", "core", "duration" ],
      [ "Cable Crunch", "core", "weight_reps" ]
    ]
    rows.each_with_index.map do |(name, muscle_group, measure_kind), index|
      ExerciseRef.new(id: index + 1, name:, muscle_group:, measure_kind:)
    end
  end

  def names_in(plans)
    by_id = library.index_by(&:id)
    plans.flat_map { |plan| plan[:exercises].map { |row| by_id.fetch(row[:exercise_id]).name } }
  end

  def workout(**overrides)
    {
      goal: "muscle", experience: "intermediate", place: "gym",
      schedule_days: [ 1, 3, 5 ], session_minutes: 45, focus: [], avoid: []
    }.merge(overrides)
  end

  it "builds push pull legs and repeats a split when more days are chosen" do
    plans = described_class.build(workout: workout(schedule_days: [ 1, 2, 3, 4, 5 ]), exercises: library)

    expect(plans.map { |plan| plan[:name] }).to eq([ "Push", "Pull", "Legs" ])
    expect(plans.first[:schedule_days]).to eq([ 1, 4 ])
  end

  it "keeps a beginner on three full-body routines" do
    plans = described_class.build(workout: workout(experience: "beginner"), exercises: library)

    expect(plans.map { |plan| plan[:name] }).to eq([ "Full body A", "Full body B", "Full body C" ])
  end

  it "drops knee-stress lifts and prescribes five by five on strength compounds" do
    plans = described_class.build(
      workout: workout(goal: "strength", avoid: [ "knees" ]),
      exercises: library
    )
    squat = plans.flat_map { |plan| plan[:exercises] }.find { |row| row[:exercise_id] == library.find { |item| item.name == "Squat" }.id }
    bench = plans.flat_map { |plan| plan[:exercises] }.find { |row| row[:exercise_id] == library.find { |item| item.name == "Bench Press" }.id }

    expect(squat).to be_nil
    expect(bench).to include(target_sets: 5, target_reps: 5)
  end

  it "keeps compounds at five by five and the rest at three by ten when strength and muscle are both chosen" do
    plans = described_class.build(
      workout: workout(goal: "strength", goals: %w[strength muscle]),
      exercises: library
    )
    rows = plans.flat_map { |plan| plan[:exercises] }
    bench = rows.find { |row| row[:exercise_id] == library.find { |item| item.name == "Bench Press" }.id }
    raise_id = library.find { |item| item.name == "Lateral Raise" }.id
    lateral = rows.find { |row| row[:exercise_id] == raise_id }

    expect(bench).to include(target_sets: 5, target_reps: 5)
    expect(lateral).to include(target_sets: 3, target_reps: 10)
  end

  it "uses only home exercises and times a plank" do
    plans = described_class.build(workout: workout(place: "home", experience: "beginner"), exercises: library)
    plank = plans.first[:exercises].find { |row| row[:exercise_id] == library.find { |item| item.name == "Plank" }.id }

    expect(names_in(plans)).not_to include("Bench Press")
    expect(plank).to include(target_sets: 3, target_duration_seconds: 30)
  end

  it "adds a focus accessory when the session still has room" do
    plans = described_class.build(
      workout: workout(session_minutes: 90, focus: [ "legs" ]),
      exercises: library
    )

    expect(names_in([ plans.first ]).last).to eq("Squat")
  end
end
