# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance strength API", type: :request do
  let!(:current_user) { create_user! }
  let(:today) { Date.new(2026, 12, 15) }

  before { sign_in_user!(current_user) }

  def bench!(user, on:, weight:, reps:, status: "completed", sets: 1)
    exercise = Exercise.find_or_create_by!(user:, name: "Bench Press") do |record|
      record.measure_kind = "weight_reps"
      record.activity_kind = "strength"
      record.muscle_group = "chest"
    end
    started = Time.zone.parse("#{on.iso8601} 18:00")
    workout = WorkoutSession.create!(
      user:, name: "Push", status:, occurred_on: on, started_at: started,
      completed_at: status == "completed" ? started + 40.minutes : nil
    )
    row = workout.session_exercises.create!(
      exercise:, exercise_name: "Bench Press", measure_kind: "weight_reps", position: 0
    )
    sets.times do |index|
      row.session_sets.create!(position: index, weight:, reps:, completed: true)
    end
  end

  it "returns the 28-day score for the signed-in user and ignores an open session" do
    bench!(current_user, on: today - 1, weight: 100, reps: 5)
    bench!(current_user, on: today, weight: 100, reps: 6)
    bench!(current_user, on: today, weight: 140, reps: 3, status: "in_progress")
    MealEntry.create!(
      user: current_user, occurred_on: today, meal_slot: "lunch", name: "Lunch",
      quantity: 1, unit: "serving", calories: 700, protein_g: 150, carbs_g: 40, fat_g: 10
    )
    other = create_user!(name: "Other", email: "other-strength@example.com")
    bench!(other, on: today, weight: 200, reps: 5)

    get "/performance/strength", params: { today: today.iso8601 }

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body["from"]).to eq("2026-11-18")
    expect(body["to"]).to eq("2026-12-15")
    expect(body["score"]).to eq(500 + 770)
    expect(body["progression_hits"]).to eq(1)
    expect(body["protein_bonus_days"]).to eq(1)
    expect(body["muscles"]["chest"]).to eq("low")
  end

  it "rejects a bad date" do
    get "/performance/strength", params: { today: "15-12-2026" }
    expect(response).to have_http_status(:unprocessable_content)
  end
end
