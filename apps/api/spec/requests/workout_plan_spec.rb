# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workout weekly plan", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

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

  it "rejects rest on a future date" do
    put "/workout_rest_days/#{Date.current.next_day.iso8601}", params: { rest: true }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end
end
