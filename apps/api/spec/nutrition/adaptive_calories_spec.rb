# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Body weight trend and adaptive calorie domain math" do
  def weight_log(date:, kg:)
    Nutrition::BodyWeightLogEntity.new(
      id: 1, occurred_on: date, weight_kg: kg, notes: nil,
      trend_kg: nil, delta_from_trend_kg: nil,
      created_at: Time.current, updated_at: Time.current
    )
  end

  def meal_entry(date:, calories:)
    Nutrition::MealEntryEntity.new(
      id: 1, food_id: nil, occurred_on: date, meal_slot: "lunch", name: "Day", image_url: nil,
      quantity: 1, unit: "serving", calories:, protein_g: 150, carbs_g: 200, fat_g: 65,
      position: 0, created_at: Time.current, updated_at: Time.current
    )
  end

  let(:lose_goal) do
    Nutrition::NutritionGoalEntity.new(
      calories_target: 2200, protein_target_g: 160.0, carbs_target_g: 220.0, fat_target_g: 75.0,
      goal_direction: "lose", weekly_rate_kg: 0.5, updated_at: Time.current
    )
  end

  it "smooths single-day water spikes using EMA in WeightTrendCalculator" do
    logs = [
      weight_log(date: Date.new(2026, 12, 1), kg: 80.0),
      weight_log(date: Date.new(2026, 12, 2), kg: 81.2), # water spike
      weight_log(date: Date.new(2026, 12, 3), kg: 79.9)
    ]

    result = Nutrition::WeightTrendCalculator.apply(logs)

    expect(result[0].trend_kg).to eq(80.0)
    expect(result[1].trend_kg).to eq(80.18)
    expect(result[1].delta_from_trend_kg).to eq(1.02)
    expect(result[2].trend_kg).to be < 80.18
  end

  it "returns insufficient_data when fewer than 14 food days or 4 weights exist" do
    as_of = Date.new(2026, 12, 14)
    entries = (0...10).map { |i| meal_entry(date: as_of - i, calories: 2200) }
    weights = [ weight_log(date: as_of - 7, kg: 80.0), weight_log(date: as_of, kg: 79.8) ]

    suggestion = Nutrition::AdaptiveCalorieCalculator.build(
      as_of_date: as_of, goal: lose_goal, entries:, weight_logs: weights
    )

    expect(suggestion.status).to eq("insufficient_data")
    expect(suggestion.logged_food_days).to eq(10)
    expect(suggestion.weight_logs_count).to eq(2)
    expect(suggestion.suggested_goal).to be_nil
  end

  it "estimates real TDEE and caps weekly calorie adjustment safely without mutating the goal" do
    as_of = Date.new(2026, 12, 14)
    # Eating 2200 kcal/day for 18 days while weight stays flat at 80.0 kg -> real TDEE ~ 2200 kcal.
    # Goal wants -0.5 kg/wk (-550 kcal/day -> raw 1650), capped to max -250 step -> 1950 kcal.
    entries = (0...18).map { |i| meal_entry(date: as_of - i, calories: 2200) }
    weights = [ 0, 4, 8, 12, 16 ].map { |d| weight_log(date: as_of - d, kg: 80.0) }

    suggestion = Nutrition::AdaptiveCalorieCalculator.build(
      as_of_date: as_of, goal: lose_goal, entries:, weight_logs: weights
    )

    expect(suggestion.status).to eq("ready")
    expect(suggestion.estimated_tdee_kcal).to eq(2200)
    expect(suggestion.suggested_goal[:calories_target]).to eq(1950)
    expect(suggestion.suggested_goal[:protein_target_g]).to eq(160.0)
    expect(suggestion.delta_calories).to eq(-250)
    expect(lose_goal.calories_target).to eq(2200)
  end
end
