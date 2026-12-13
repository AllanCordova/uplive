# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workout session per-set previous values", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  it "returns per-set previous numbers for the same routine and keeps new sets empty" do
    exercise = Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
    routine = Routine.create!(user: current_user, name: "Push")
    other_routine = Routine.create!(user: current_user, name: "Upper")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 3, target_reps: 8, target_weight: 60)
    RoutineExercise.create!(routine: other_routine, exercise:, position: 0, target_sets: 2, target_reps: 12, target_weight: 40)

    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    first = JSON.parse(response.body)
    first_sets = first["exercises"].first["sets"]
    patch "/workout_sessions/#{first['id']}/sets/#{first_sets[0]['id']}", params: { weight: 60, reps: 10 }, as: :json
    patch "/workout_sessions/#{first['id']}/sets/#{first_sets[1]['id']}", params: { weight: 62.5, reps: 8 }, as: :json
    post "/workout_sessions/#{first['id']}/complete", params: { update_routine: false }, as: :json

    post "/workout_sessions", params: { routine_id: other_routine.id }, as: :json
    other = JSON.parse(response.body)
    other_set = other["exercises"].first["sets"].first
    patch "/workout_sessions/#{other['id']}/sets/#{other_set['id']}", params: { weight: 40, reps: 12 }, as: :json
    post "/workout_sessions/#{other['id']}/complete", params: { update_routine: false }, as: :json

    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    expect(response).to have_http_status(:created)
    next_session = JSON.parse(response.body)
    next_sets = next_session["exercises"].first["sets"]

    expect(next_sets.map { |s| [ s["weight"], s["reps"], s["completed"] ] }).to eq([
      [ nil, nil, false ],
      [ nil, nil, false ],
      [ nil, nil, false ]
    ])
    expect(next_sets[0]["previous"]).to include("weight" => 60.0, "reps" => 10)
    expect(next_sets[1]["previous"]).to include("weight" => 62.5, "reps" => 8)
    expect(next_sets[2]["previous"]).to be_nil
  end
end
