# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Saved meals API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def create_food!(name:, calories:, protein_g:, carbs_g:, fat_g:, image_url: nil)
    Food.create!(
      user: current_user, name:, serving_size: 100, serving_unit: "g",
      calories:, protein_g:, carbs_g:, fat_g:, source: "custom", image_url:
    )
  end

  it "creates, updates, logs with serving multipliers, and keeps past entries frozen" do
    chicken = create_food!(name: "Chicken", calories: 160, protein_g: 32, carbs_g: 0, fat_g: 3, image_url: "https://example.com/chicken.jpg")
    rice = create_food!(name: "Rice", calories: 130, protein_g: 2.5, carbs_g: 28, fat_g: 0.3)

    post "/saved_meals", params: {
      saved_meal: {
        name: "Standard Lunch",
        notes: "Prep 2 bowls",
        default_servings: 2,
        items: [
          { food_id: chicken.id, quantity: 300 },
          { food_id: rice.id, quantity: 200 },
          { name: "Olive Oil", quantity: 1, unit: "tbsp", calories: 120, protein_g: 0, carbs_g: 0, fat_g: 14 }
        ]
      }
    }, as: :json

    expect(response).to have_http_status(:created)
    meal = JSON.parse(response.body)
    expect(meal["name"]).to eq("Standard Lunch")
    expect(meal["default_servings"]).to eq(2.0)
    expect(meal["items"].size).to eq(3)
    expect(meal["items"].first["image_url"]).to eq("https://example.com/chicken.jpg")
    expect(meal["totals"]["calories"]).to eq(860.0)
    expect(meal["per_serving"]["calories"]).to eq(430.0)

    # Log 1.5 servings (factor 1.5 / 2 = 0.75) -> 645 kcal
    post "/saved_meals/#{meal['id']}/log", params: {
      occurred_on: "2026-12-14", meal_slot: "lunch", servings: 1.5
    }, as: :json
    expect(response).to have_http_status(:created)
    logged = JSON.parse(response.body)
    expect(logged.size).to eq(3)
    expect(logged.sum { |e| e["calories"] }.round(1)).to eq(645.0)
    expect(logged.first["image_url"]).to eq("https://example.com/chicken.jpg")

    # Updating or deleting the saved meal never rewrites historical diary entries
    patch "/saved_meals/#{meal['id']}", params: {
      saved_meal: {
        name: "Light Lunch",
        default_servings: 1,
        items: [ { food_id: rice.id, quantity: 100 } ]
      }
    }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["per_serving"]["calories"]).to eq(130.0)

    delete "/saved_meals/#{meal['id']}", as: :json
    expect(response).to have_http_status(:no_content)

    get "/nutrition/diary", params: { date: "2026-12-14" }
    expect(JSON.parse(response.body)["totals"]["calories"]).to eq(645.0)
  end

  it "preserves frozen snapshots when a referenced food is deleted, protects ownership, and cleans up on account deletion" do
    whey = create_food!(name: "Whey Protein", calories: 400, protein_g: 80, carbs_g: 8, fat_g: 4)

    post "/saved_meals", params: {
      saved_meal: {
        name: "Post-workout Shake",
        default_servings: 1,
        items: [ { food_id: whey.id, quantity: 30 } ]
      }
    }, as: :json
    expect(response).to have_http_status(:created)
    meal_id = JSON.parse(response.body)["id"]

    # Delete referenced food — saved meal item remains intact with frozen macros
    delete "/foods/#{whey.id}", as: :json
    expect(response).to have_http_status(:no_content)

    get "/saved_meals", as: :json
    expect(response).to have_http_status(:ok)
    saved = JSON.parse(response.body).first
    expect(saved["per_serving"]["calories"]).to eq(120.0)
    expect(saved["items"].first["food_id"]).to be_nil
    expect(saved["items"].first["name"]).to eq("Whey Protein")

    # Still loggable cleanly at 0.5x
    post "/saved_meals/#{meal_id}/log", params: {
      occurred_on: "2026-12-14", meal_slot: "snacks", servings: 0.5
    }, as: :json
    expect(response).to have_http_status(:created)
    expect(JSON.parse(response.body).first["calories"]).to eq(60.0)

    # Ownership isolation
    other = create_user!(email: "other-saved-meal@example.com")
    other_meal = SavedMeal.create!(user: other, name: "Secret Bowl", default_servings: 1)
    delete "/saved_meals/#{other_meal.id}", as: :json
    expect(response).to have_http_status(:not_found)

    # Account deletion cascade
    delete "/account", as: :json
    expect(response).to have_http_status(:no_content)
    expect(SavedMeal.where(user_id: current_user.id)).to be_empty
  end
end
