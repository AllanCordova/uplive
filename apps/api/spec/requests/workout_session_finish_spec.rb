# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workout session finish", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  it "rejects zero reps and keeps the session in progress" do
    exercise = Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
    routine = Routine.create!(user: current_user, name: "Push")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 8, target_weight: 40)
    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    session = JSON.parse(response.body)
    set_id = session["exercises"].first["sets"].first["id"]

    patch "/workout_sessions/#{session['id']}/sets/#{set_id}", params: { weight: 40, reps: 0 }, as: :json
    expect(response).to have_http_status(:unprocessable_content)

    post "/workout_sessions/#{session['id']}/complete", params: { update_routine: true }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["status"]).to eq("completed")
    expect(routine.routine_exercises.first.reload.target_reps).to eq(8)
  end
end
