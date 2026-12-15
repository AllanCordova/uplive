# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Nutrition domain", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  it "reads and updates daily nutrition goals" do
    get "/nutrition/goal", as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["calories_target"]).to eq(2000)

    patch "/nutrition/goal", params: {
      goal: { calories_target: 2400, protein_target_g: 180, carbs_target_g: 250, fat_target_g: 75 }
    }, as: :json
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body).to include("calories_target" => 2400, "protein_target_g" => 180.0, "carbs_target_g" => 250.0, "fat_target_g" => 75.0)
  end

  it "logs scaled frozen entries, quick adds, copies meals, and keeps history immutable" do
    post "/foods", params: {
      food: {
        name: "Cooked White Rice", serving_size: 100, serving_unit: "g",
        calories: 128, protein_g: 2.5, carbs_g: 28.1, fat_g: 0.2, source: "custom"
      }
    }, as: :json
    expect(response).to have_http_status(:created)
    rice = JSON.parse(response.body)

    day = Date.new(2026, 12, 12)
    next_day = Date.new(2026, 12, 13)

    # Log 150g of rice (1.5x of 100g serving)
    post "/nutrition/entries", params: {
      entry: { food_id: rice["id"], occurred_on: day.iso8601, meal_slot: "lunch", quantity: 150 }
    }, as: :json
    expect(response).to have_http_status(:created)
    rice_entry = JSON.parse(response.body)
    expect(rice_entry["calories"]).to eq(192.0)

    # Quick Add entry
    post "/nutrition/entries", params: {
      entry: {
        occurred_on: day.iso8601, meal_slot: "snacks", name: "Protein Bar",
        calories: 210, protein_g: 20, carbs_g: 22, fat_g: 6
      }
    }, as: :json
    expect(response).to have_http_status(:created)

    # Editing or deleting the food later never rewrites historical diary entries
    patch "/foods/#{rice['id']}", params: { food: { calories: 999 } }, as: :json
    expect(response).to have_http_status(:ok)
    delete "/foods/#{rice['id']}", as: :json
    expect(response).to have_http_status(:no_content)

    get "/nutrition/diary", params: { date: day.iso8601 }
    expect(response).to have_http_status(:ok)
    diary = JSON.parse(response.body)
    expect(diary["totals"]["calories"]).to eq(402.0)
    expect(diary["entries"].first["calories"]).to eq(192.0)
    expect(diary["entries"].first["food_id"]).to be_nil

    # Fetching and editing portion of an entry scales macros even after food deletion
    get "/nutrition/entries/#{rice_entry['id']}", as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["quantity"]).to eq(150.0)

    patch "/nutrition/entries/#{rice_entry['id']}", params: { entry: { quantity: 75 } }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["calories"]).to eq(96.0)

    # Restore 150g before copy check
    patch "/nutrition/entries/#{rice_entry['id']}", params: { entry: { quantity: 150 } }, as: :json
    expect(response).to have_http_status(:ok)

    # Copy day to next_day
    post "/nutrition/entries/copy", params: { from_date: day.iso8601, to_date: next_day.iso8601 }, as: :json
    expect(response).to have_http_status(:created)
    expect(JSON.parse(response.body).size).to eq(2)

    get "/nutrition/diary", params: { date: next_day.iso8601 }
    expect(JSON.parse(response.body)["totals"]["calories"]).to eq(402.0)
  end

  it "orders recent foods first, protects ownership, and cleans up on account deletion" do
    post "/foods", params: {
      food: {
        name: "Homemade Granola", brand: "Kitchen", serving_size: 50, serving_unit: "g",
        calories: 220, protein_g: 6, carbs_g: 32, fat_g: 8,
        image_url: "https://images.openfoodfacts.org/granola.jpg"
      }
    }, as: :json
    expect(response).to have_http_status(:created)
    granola = JSON.parse(response.body)
    expect(granola["image_url"]).to eq("https://images.openfoodfacts.org/granola.jpg")

    post "/nutrition/entries", params: {
      entry: { food_id: granola["id"], occurred_on: "2026-12-13", meal_slot: "breakfast", quantity: 50 }
    }, as: :json
    expect(response).to have_http_status(:created)
    expect(JSON.parse(response.body)["image_url"]).to eq("https://images.openfoodfacts.org/granola.jpg")

    get "/foods", as: :json
    expect(JSON.parse(response.body).first["id"]).to eq(granola["id"])
    expect(JSON.parse(response.body).first["recent"]).to be(true)

    other = create_user!(email: "other-nutrition@example.com")
    other_food = Food.create!(user: other, name: "Secret Shake", serving_size: 100, serving_unit: "ml", calories: 100)
    patch "/foods/#{other_food.id}", params: { food: { name: "Hacked" } }, as: :json
    expect(response).to have_http_status(:not_found)

    delete "/account", as: :json
    expect(response).to have_http_status(:no_content)
    expect(Food.where(user_id: current_user.id)).to be_empty
    expect(MealEntry.where(user_id: current_user.id)).to be_empty
  end
end
