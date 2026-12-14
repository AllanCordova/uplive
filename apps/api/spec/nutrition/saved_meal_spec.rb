# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Nutrition saved meal domain rules" do
  let(:chicken) do
    Nutrition::FoodEntity.new(
      id: 1, name: "Grilled Chicken", brand: nil, serving_size: 100, serving_unit: "g",
      calories: 160, protein_g: 32, carbs_g: 0, fat_g: 3, source: "starter",
      external_id: nil, image_url: nil, archived: false, recent: false,
      created_at: Time.current, updated_at: Time.current
    )
  end

  it "computes per-serving macros and scales saved meal items by target servings" do
    items = [
      Nutrition::SavedMealItemEntity.new(
        id: 1, food_id: 1, name: "Chicken", image_url: nil,
        quantity: 200, unit: "g", calories: 320, protein_g: 64, carbs_g: 0, fat_g: 6, position: 0
      ),
      Nutrition::SavedMealItemEntity.new(
        id: 2, food_id: nil, name: "Olive Oil", image_url: nil,
        quantity: 10, unit: "g", calories: 88, protein_g: 0, carbs_g: 0, fat_g: 10, position: 1
      )
    ]

    per_serving = Nutrition::MacroScaling.per_serving(items, default_servings: 2)
    expect(per_serving).to eq(calories: 204.0, protein_g: 32.0, carbs_g: 0.0, fat_g: 8.0)

    meal = Nutrition::SavedMealEntity.new(
      id: 7, name: "Lunch Prep", notes: nil, default_servings: 2,
      items:, totals: { calories: 408.0, protein_g: 64.0, carbs_g: 0.0, fat_g: 16.0 },
      per_serving:, created_at: Time.current, updated_at: Time.current
    )

    scaled = Nutrition::MacroScaling.scale_saved_meal_items(saved_meal: meal, servings: 1.5)
    expect(scaled.first).to include(quantity: 150.0, calories: 240.0, protein_g: 48.0)
    expect(scaled.last).to include(quantity: 7.5, calories: 66.0, fat_g: 7.5)
  end

  it "resolves linked foods and snapshot items in CreateSavedMeal without hitting the DB" do
    food_repo = instance_double(Nutrition::ActiveRecordNutritionRepository)
    meal_repo = instance_double(Nutrition::ActiveRecordSavedMealRepository)
    allow(food_repo).to receive(:find_food).with(1, user_id: 9).and_return(chicken)
    allow(meal_repo).to receive(:create_saved_meal) { |**kwargs| kwargs }

    result = Nutrition::CreateSavedMeal.new(repository: meal_repo, nutrition_repository: food_repo).call(
      user_id: 9,
      name: "Post-workout",
      default_servings: 1,
      items: [
        { food_id: 1, quantity: 150 },
        { name: "Honey", quantity: 1, unit: "tbsp", calories: 60, protein_g: 0, carbs_g: 16, fat_g: 0 }
      ]
    )

    expect(result[:items].first).to include(food_id: 1, name: "Grilled Chicken", calories: 240.0, protein_g: 48.0, position: 0)
    expect(result[:items].last).to include(food_id: nil, name: "Honey", calories: 60.0, carbs_g: 16.0, position: 1)
  end

  it "logs scaled entries via LogSavedMeal with a fake repository" do
    meal = Nutrition::SavedMealEntity.new(
      id: 4, name: "Shake", notes: nil, default_servings: 1,
      items: [
        Nutrition::SavedMealItemEntity.new(
          id: 10, food_id: 1, name: "Whey", image_url: nil,
          quantity: 30, unit: "g", calories: 120, protein_g: 24, carbs_g: 3, fat_g: 1.5, position: 0
        )
      ],
      totals: { calories: 120.0, protein_g: 24.0, carbs_g: 3.0, fat_g: 1.5 },
      per_serving: { calories: 120.0, protein_g: 24.0, carbs_g: 3.0, fat_g: 1.5 },
      created_at: Time.current, updated_at: Time.current
    )
    meal_repo = instance_double(Nutrition::ActiveRecordSavedMealRepository)
    allow(meal_repo).to receive(:find_saved_meal).with(4, user_id: 9).and_return(meal)
    expect(meal_repo).to receive(:create_entries_batch).with(
      user_id: 9,
      occurred_on: Date.new(2026, 12, 14),
      meal_slot: "snacks",
      items: [ include(name: "Whey", quantity: 15.0, calories: 60.0, protein_g: 12.0) ]
    ).and_return([])

    Nutrition::LogSavedMeal.new(repository: meal_repo).call(
      4, user_id: 9, occurred_on: "2026-12-14", meal_slot: "snacks", servings: 0.5
    )
  end
end
