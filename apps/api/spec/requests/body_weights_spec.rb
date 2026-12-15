# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Body weights and adaptive calorie suggestions", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  it "upserts daily weights uniquely, computes EMA trend, and serves editable adaptive suggestions without auto-applying" do
    patch "/nutrition/goal", params: {
      goal: {
        calories_target: 2300, protein_target_g: 160, carbs_target_g: 250, fat_target_g: 70,
        goal_direction: "lose", weekly_rate_kg: 0.5
      }
    }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)).to include("goal_direction" => "lose", "weekly_rate_kg" => 0.5)

    # Upsert same day twice updates existing row rather than duplicating
    put "/nutrition/body_weights/2026-12-14", params: {
      body_weight: { weight_kg: 80.5, notes: "Morning fasted" }
    }, as: :json
    expect(response).to have_http_status(:ok)

    put "/nutrition/body_weights/2026-12-14", params: {
      body_weight: { weight_kg: 80.2, notes: "Corrected scale" }
    }, as: :json
    expect(response).to have_http_status(:ok)
    expect(BodyWeightLog.where(user: current_user, occurred_on: Date.new(2026, 12, 14)).count).to eq(1)

    # Insufficient data initially
    get "/nutrition/adaptive_suggestion", params: { date: "2026-12-14" }
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["status"]).to eq("insufficient_data")

    # Seed 16 days of food entries (2300 kcal/day) and 5 weight logs staying steady at ~80 kg
    anchor = Date.new(2026, 12, 14)
    (0...16).each do |offset|
      MealEntry.create!(
        user: current_user, occurred_on: anchor - offset, meal_slot: "lunch",
        name: "Daily total", quantity: 1, unit: "serving",
        calories: 2300, protein_g: 160, carbs_g: 250, fat_g: 70
      )
    end
    [ 3, 6, 10, 14 ].each do |offset|
      BodyWeightLog.create!(user: current_user, occurred_on: anchor - offset, weight_kg: 80.2)
    end

    get "/nutrition/body_weights", params: { end_date: "2026-12-14", days: 30 }
    expect(response).to have_http_status(:ok)
    weights = JSON.parse(response.body)
    expect(weights.size).to eq(5)
    expect(weights.last["trend_kg"]).to eq(80.2)

    get "/nutrition/adaptive_suggestion", params: { date: "2026-12-14" }
    expect(response).to have_http_status(:ok)
    suggestion = JSON.parse(response.body)
    expect(suggestion["status"]).to eq("ready")
    expect(suggestion["estimated_tdee_kcal"]).to eq(2300)
    expect(suggestion["suggested_goal"]["calories_target"]).to eq(2050)

    # Suggestion never auto-applies to NutritionGoal
    get "/nutrition/goal", as: :json
    expect(JSON.parse(response.body)["calories_target"]).to eq(2300)

    # Delete a weight log and verify ownership isolation + account deletion cleanup
    delete "/nutrition/body_weights/2026-12-14", as: :json
    expect(response).to have_http_status(:no_content)

    other = create_user!(email: "other-weight@example.com")
    BodyWeightLog.create!(user: other, occurred_on: Date.new(2026, 12, 1), weight_kg: 70.0)
    delete "/nutrition/body_weights/2026-12-01", as: :json
    expect(response).to have_http_status(:not_found)

    delete "/account", as: :json
    expect(response).to have_http_status(:no_content)
    expect(BodyWeightLog.where(user_id: current_user.id)).to be_empty
  end
end
