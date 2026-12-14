# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Saved Meals API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def food!
    Food.create!(
      user: current_user, name: "Rolled Oats", serving_size: 100, serving_unit: "g",
      calories: 389, protein_g: 16.9, carbs_g: 66.3, fat_g: 6.9, source: "starter"
    )
  end

  def saved_meal!
    meal = SavedMeal.create!(user: current_user, name: "Morning Oats", default_servings: 1)
    meal.saved_meal_items.create!(
      food: food!, name: "Rolled Oats", quantity: 50, unit: "g",
      calories: 194.5, protein_g: 8.5, carbs_g: 33.2, fat_g: 3.5, position: 0
    )
    meal
  end

  path "/saved_meals" do
    get "List saved meals" do
      tags "Nutrition"
      produces "application/json"
      response "200", "saved meals listed" do
        before { saved_meal! }
        run_test!
      end
    end

    post "Create saved meal" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :saved_meal, in: :body, schema: {
        type: :object,
        properties: {
          saved_meal: {
            type: :object,
            properties: {
              name: { type: :string },
              notes: { type: :string, nullable: true },
              default_servings: { type: :number },
              items: {
                type: :array,
                items: {
                  type: :object,
                  properties: {
                    food_id: { type: :integer, nullable: true },
                    name: { type: :string },
                    quantity: { type: :number },
                    unit: { type: :string },
                    calories: { type: :number },
                    protein_g: { type: :number },
                    carbs_g: { type: :number },
                    fat_g: { type: :number }
                  }
                }
              }
            },
            required: %w[name items]
          }
        },
        required: %w[saved_meal]
      }
      response "201", "saved meal created" do
        let(:saved_meal) do
          {
            saved_meal: {
              name: "Protein Oats",
              default_servings: 1,
              items: [ { food_id: food!.id, quantity: 60 } ]
            }
          }
        end
        run_test!
      end
    end
  end

  path "/saved_meals/{id}" do
    parameter name: :id, in: :path, type: :integer

    patch "Update saved meal" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :saved_meal, in: :body, schema: {
        type: :object,
        properties: {
          saved_meal: {
            type: :object,
            properties: {
              name: { type: :string },
              notes: { type: :string, nullable: true },
              default_servings: { type: :number },
              items: { type: :array, items: { type: :object } }
            }
          }
        }
      }
      response "200", "saved meal updated" do
        let(:id) { saved_meal!.id }
        let(:saved_meal) do
          {
            saved_meal: {
              name: "Updated Oats",
              default_servings: 2,
              items: [ { food_id: food!.id, quantity: 100 } ]
            }
          }
        end
        run_test!
      end
    end

    delete "Delete saved meal" do
      tags "Nutrition"
      response "204", "saved meal deleted" do
        let(:id) { saved_meal!.id }
        run_test!
      end
    end
  end

  path "/saved_meals/{id}/log" do
    parameter name: :id, in: :path, type: :integer

    post "Log saved meal to diary" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          occurred_on: { type: :string, example: "2026-12-14" },
          meal_slot: { type: :string, example: "breakfast" },
          servings: { type: :number, example: 1.5 }
        },
        required: %w[occurred_on meal_slot]
      }
      response "201", "entries logged" do
        let(:id) { saved_meal!.id }
        let(:payload) { { occurred_on: "2026-12-14", meal_slot: "breakfast", servings: 1 } }
        run_test!
      end
    end
  end
end
