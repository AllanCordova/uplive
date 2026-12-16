# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance sports API", type: :request do
  let!(:current_user) { create_user! }
  let(:today) { Date.new(2026, 12, 16) }

  before { sign_in_user!(current_user) }

  def practice!(user, name:, kind:, seconds: nil, distance: nil, status: "completed")
    exercise = Exercise.find_or_create_by!(user:, name:) do |record|
      record.measure_kind = "intensity_duration"
      record.activity_kind = kind
      record.muscle_group = "other"
    end
    started = Time.zone.parse("#{today.iso8601} 08:00")
    workout = WorkoutSession.create!(
      user:, name:, status:, occurred_on: today, started_at: started,
      completed_at: status == "completed" ? started + 5.hours : nil
    )
    row = workout.session_exercises.create!(
      exercise:, exercise_name: name, measure_kind: "intensity_duration", position: 0
    )
    row.session_sets.create!(
      position: 0, duration_seconds: seconds, distance_km: distance, intensity: 5, completed: true
    )
  end

  it "levels cardio and sport from the duration the person entered" do
    practice!(current_user, name: "Hiking", kind: "cardio", seconds: 18 * 3600)
    practice!(current_user, name: "Hiking", kind: "cardio", seconds: nil)
    practice!(current_user, name: "Bench Press", kind: "strength", seconds: 18 * 3600)
    practice!(current_user, name: "Soccer", kind: "sport", seconds: 1.hour, status: "in_progress")
    other = create_user!(name: "Other", email: "other-sport@example.com")
    practice!(other, name: "Running", kind: "cardio", seconds: 25 * 3600)

    get "/performance/sports"

    expect(response).to have_http_status(:ok)
    hiking = JSON.parse(response.body)["activities"].find { |row| row["name"] == "Hiking" }
    expect(hiking["hours"]).to eq(18.0)
    expect(hiking["level"]).to eq(4)
    expect(JSON.parse(response.body)["activities"].map { |row| row["name"] }).to eq([ "Hiking" ])
  end

  it "completes a milestone from the sport workout and leaves a note-only goal open" do
    practice!(current_user, name: "Hiking", kind: "cardio", seconds: 4 * 3600, distance: 12)

    post "/performance/milestones", params: {
      milestone: { activity_name: "Hiking", title: "Reach the ridge", distance_km: 12, duration_seconds: 4 * 3600 }
    }, as: :json
    post "/performance/milestones", params: {
      milestone: { activity_name: "Hiking", title: "Land the technique" }
    }, as: :json

    get "/performance/sports"
    milestones = JSON.parse(response.body)["activities"].find { |row| row["name"] == "Hiking" }["milestones"]
    ridge = milestones.find { |row| row["title"] == "Reach the ridge" }
    technique = milestones.find { |row| row["title"] == "Land the technique" }
    expect(ridge["status"]).to eq("completed")
    expect(ridge["completed_on"]).to eq(today.iso8601)
    expect(technique["status"]).to eq("open")
  end

  it "rejects a milestone without a title" do
    post "/performance/milestones", params: { milestone: { activity_name: "Soccer", title: "" } }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end
end
