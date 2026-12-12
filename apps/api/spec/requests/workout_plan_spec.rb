# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workout weekly plan", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  def routine_with_history!
    exercise = Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
    routine = Routine.create!(user: current_user, name: "Push", schedule_days: [ Date.current.wday ])
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 2, target_reps: 8, target_weight: 40)
    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    session = JSON.parse(response.body)
    session["exercises"].first["sets"].each do |set|
      patch "/workout_sessions/#{session['id']}/sets/#{set['id']}", params: { weight: 40, reps: 8 }, as: :json
    end
    post "/workout_sessions/#{session['id']}/complete", as: :json
    routine
  end

  it "marks and clears a rest day without touching completed history" do
    put "/workout_rest_days/#{Date.current.iso8601}", params: { rest: true }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body).map { |row| row["occurred_on"] }).to eq([ Date.current.iso8601 ])

    get "/workout_rest_days"
    expect(JSON.parse(response.body).length).to eq(1)

    put "/workout_rest_days/#{Date.current.iso8601}", params: { rest: false }, as: :json
    expect(JSON.parse(response.body)).to eq([])
  end

  it "clears rest when a session starts on that date" do
    routine = Routine.create!(user: current_user, name: "Push")
    exercise = Exercise.create!(user: current_user, name: "Squat", measure_kind: "weight_reps")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 5)
    put "/workout_rest_days/#{Date.current.iso8601}", params: { rest: true }, as: :json

    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    expect(response).to have_http_status(:created)

    get "/workout_rest_days"
    expect(JSON.parse(response.body)).to eq([])
  end

  it "returns an editable next-load suggestion from the last completed session" do
    routine = routine_with_history!

    get "/routines/#{routine.id}/next_load"
    expect(response).to have_http_status(:ok)
    suggestion = JSON.parse(response.body).first
    expect(suggestion["exercise_name"]).to eq("Bench Press")
    expect(suggestion["suggested_weight"]).to eq(42.5)
    expect(suggestion["suggested_reps"]).to eq(8)
    expect(routine.routine_exercises.first.reload.target_weight.to_f).to eq(40.0)
  end

  it "rejects rest on a future date" do
    put "/workout_rest_days/#{Date.current.next_day.iso8601}", params: { rest: true }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end
end
