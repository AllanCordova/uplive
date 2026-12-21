# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance life API", type: :request do
  let!(:current_user) { create_user! }
  let(:start) { Date.new(2026, 11, 25) }

  before { sign_in_user!(current_user) }

  def bench!(user, on:)
    exercise = Exercise.find_or_create_by!(user:, name: "Bench Press") do |record|
      record.measure_kind = "weight_reps"
      record.activity_kind = "strength"
      record.muscle_group = "chest"
    end
    started = Time.zone.parse("#{on.iso8601} 18:00")
    workout = WorkoutSession.create!(
      user:, name: "Push", status: "completed", occurred_on: on, started_at: started, completed_at: started + 40.minutes
    )
    row = workout.session_exercises.create!(exercise:, exercise_name: "Bench Press", measure_kind: "weight_reps", position: 0)
    5.times { |index| row.session_sets.create!(position: index, weight: 200, reps: 10, completed: true) }
  end

  it "opens Season 1 and keeps intellect locked" do
    get "/performance/life", params: { today: start.iso8601 }

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body["season"]["name"]).to eq("Season 1")
    expect(body["season"]["length_days"]).to eq(90)
    intellect = body["attributes"].find { |row| row["key"] == "intellect" }
    expect(intellect["locked"]).to eq(true)
    expect(intellect["score"]).to be_nil
  end

  it "rusts strength after a quiet stretch and a rest day ends that rust" do
    get "/performance/life", params: { today: start.iso8601 }
    bench!(current_user, on: start)
    other = create_user!(name: "Other", email: "other-life@example.com")
    bench!(other, on: start)

    get "/performance/life", params: { today: (start + 21).iso8601 }
    strength = JSON.parse(response.body)["attributes"].find { |row| row["key"] == "strength" }
    expect(strength["raw"]).to eq(32)
    expect(strength["score"]).to eq(27)

    WorkoutRestDay.create!(user: current_user, occurred_on: start + 21)
    get "/performance/life", params: { today: (start + 21).iso8601 }
    rested = JSON.parse(response.body)["attributes"].find { |row| row["key"] == "strength" }
    expect(rested["score"]).to eq(32)
  end

  it "renames the active season, then freezes it and opens the next one" do
    get "/performance/life", params: { today: start.iso8601 }
    id = JSON.parse(response.body)["season"]["id"]

    patch "/performance/seasons/#{id}", params: { season: { name: "Summer" }, today: start.iso8601 }, as: :json
    expect(JSON.parse(response.body)["season"]["name"]).to eq("Summer")

    post "/performance/seasons/#{id}/close", params: { today: (start + 10).iso8601 }, as: :json
    body = JSON.parse(response.body)
    expect(body["season"]["name"]).to eq("Season 2")
    expect(body["past_seasons"].first["name"]).to eq("Summer")
    expect(body["past_seasons"].first["closed_on"]).to eq((start + 10).iso8601)
  end

  it "rejects a blank season name" do
    get "/performance/life", params: { today: start.iso8601 }
    id = JSON.parse(response.body)["season"]["id"]
    patch "/performance/seasons/#{id}", params: { season: { name: "  " }, today: start.iso8601 }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end
end
