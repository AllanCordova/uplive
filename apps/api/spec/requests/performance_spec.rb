# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Performance energy balance API", type: :request do
  let!(:current_user) { create_user! }
  let(:day) { Date.new(2026, 12, 15) }

  before { sign_in_user!(current_user) }

  def weigh!(user = current_user)
    BodyWeightLog.create!(user:, occurred_on: day, weight_kg: 80)
  end

  def eat!(user = current_user)
    MealEntry.create!(
      user:, occurred_on: day, meal_slot: "lunch", name: "Lunch",
      quantity: 1, unit: "serving", calories: 400, protein_g: 30, carbs_g: 40, fat_g: 10
    )
  end

  def run!(user = current_user, status: "completed")
    exercise = Exercise.create!(
      user:, name: "Running", measure_kind: "intensity_duration",
      activity_kind: "cardio", muscle_group: "other"
    )
    started = Time.zone.parse("2026-12-15 18:00")
    workout = WorkoutSession.create!(
      user:, name: "Run", status:, occurred_on: day, started_at: started,
      completed_at: status == "completed" ? started + 30.minutes : nil
    )
    row = workout.session_exercises.create!(
      exercise:, exercise_name: "Running", measure_kind: "intensity_duration", position: 0
    )
    row.session_sets.create!(position: 0, duration_seconds: 1800, intensity: 8, completed: true)
  end

  it "saves a body profile and keeps workout calories off the diary target until asked" do
    patch "/performance/settings", params: {
      settings: { sex: "male", age_years: 30, height_cm: 180 }
    }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)).to include(
      "sex" => "male", "age_years" => 30, "height_cm" => 180.0,
      "include_workout_calories_in_target" => false, "profile_complete" => true
    )

    weigh!
    eat!
    run!
    run!(status: "in_progress")

    get "/performance/energy_balance", params: { from: day.iso8601, to: day.iso8601 }
    body = JSON.parse(response.body)
    expect(body["days"].first).to include("eaten_kcal" => 400, "workout_kcal" => 512, "basal_kcal" => 1780, "spent_kcal" => 2292)
    expect(body["balance_kcal"]).to eq(400 - 2292)

    get "/nutrition/diary", params: { date: day.iso8601 }
    diary = JSON.parse(response.body)
    expect(diary["displayed_calories_target"]).to eq(diary["goal"]["calories_target"])
    expect(diary["workout_kcal"]).to eq(512)
    expect(diary["basal_kcal"]).to eq(1780)
    expect(diary["workout_note"]).to be_nil
    expect(diary["profile_complete"]).to be(true)

    patch "/performance/settings", params: { settings: { include_workout_calories_in_target: true } }, as: :json
    expect(response).to have_http_status(:ok)

    get "/nutrition/diary", params: { date: day.iso8601 }
    bumped = JSON.parse(response.body)
    expect(bumped["include_workout_calories_in_target"]).to be(true)
    expect(bumped["displayed_calories_target"]).to eq(bumped["goal"]["calories_target"] + 512)
    expect(bumped["goal"]["calories_target"]).to eq(2000)
  end

  it "hides another person's sessions and removes settings with the account" do
    other = create_user!(name: "Other", email: "other@example.com")
    weigh!(other)
    run!(other)
    PerformanceSetting.create!(user: current_user, sex: "female", age_years: 28, height_cm: 165)

    get "/performance/energy_balance", params: { from: day.iso8601, to: day.iso8601 }
    expect(JSON.parse(response.body)["days"].first["workout_kcal"]).to eq(0)

    delete "/account", as: :json
    expect(response).to have_http_status(:no_content)
    expect(PerformanceSetting.where(user_id: current_user.id)).to be_empty
  end
end
