# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Nutrition API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def food!
    Food.create!(
      user: current_user, name: "Cooked White Rice", serving_size: 100, serving_unit: "g",
      calories: 128, protein_g: 2.5, carbs_g: 28.1, fat_g: 0.2, source: "starter"
    )
  end

  def entry!(date = Date.new(2026, 12, 12))
    MealEntry.create!(
      user: current_user, food: food!, occurred_on: date, meal_slot: "lunch",
      name: "Cooked White Rice", quantity: 100, unit: "g",
      calories: 128, protein_g: 2.5, carbs_g: 28.1, fat_g: 0.2
    )
  end

  path "/nutrition/goal" do
    get "Show nutrition goal" do
      tags "Nutrition"
      produces "application/json"
      response "200", "goal returned" do
        run_test!
      end
    end

    patch "Update nutrition goal" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :goal, in: :body, schema: {
        type: :object,
        properties: {
          goal: {
            type: :object,
            properties: {
              calories_target: { type: :integer }, protein_target_g: { type: :number },
              carbs_target_g: { type: :number }, fat_target_g: { type: :number }
            }
          }
        },
        required: %w[goal]
      }
      response "200", "goal updated" do
        let(:goal) { { goal: { calories_target: 2200, protein_target_g: 160, carbs_target_g: 230, fat_target_g: 70 } } }
        run_test!
      end
    end
  end

  path "/foods" do
    get "List foods" do
      tags "Nutrition"
      produces "application/json"
      parameter name: :q, in: :query, type: :string, required: false
      parameter name: :archived, in: :query, type: :boolean, required: false
      response "200", "foods listed" do
        run_test!
      end
    end

    post "Create food" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :food, in: :body, schema: {
        type: :object,
        properties: {
          food: {
            type: :object,
            properties: {
              name: { type: :string }, brand: { type: :string, nullable: true },
              serving_size: { type: :number }, serving_unit: { type: :string },
              calories: { type: :number }, protein_g: { type: :number },
              carbs_g: { type: :number }, fat_g: { type: :number },
              source: { type: :string }, external_id: { type: :string, nullable: true },
              image_url: { type: :string, nullable: true }
            },
            required: %w[name]
          }
        },
        required: %w[food]
      }
      response "201", "food created" do
        let(:food) do
          { food: { name: "Oatmeal", serving_size: 50, serving_unit: "g", calories: 190, protein_g: 7, carbs_g: 32, fat_g: 4 } }
        end
        run_test!
      end
    end
  end

  path "/foods/search" do
    get "Search Open Food Facts catalog" do
      tags "Nutrition"
      produces "application/json"
      parameter name: :q, in: :query, type: :string, required: false
      response "200", "external foods returned" do
        let(:q) { "a" }
        run_test!
      end
    end
  end

  path "/foods/{id}" do
    parameter name: :id, in: :path, type: :integer

    patch "Update food" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :food, in: :body, schema: {
        type: :object,
        properties: { food: { type: :object, properties: { name: { type: :string }, calories: { type: :number } } } }
      }
      response "200", "food updated" do
        let(:id) { food!.id }
        let(:food) { { food: { name: "White Rice (TACO)" } } }
        run_test!
      end
    end

    delete "Delete food" do
      tags "Nutrition"
      response "204", "food deleted" do
        let(:id) { food!.id }
        run_test!
      end
    end
  end

  path "/nutrition/diary" do
    get "Show daily nutrition diary" do
      tags "Nutrition"
      produces "application/json"
      parameter name: :date, in: :query, type: :string, required: false
      response "200", "diary returned" do
        let(:date) { "2026-12-12" }
        run_test!
      end
    end
  end

  path "/nutrition/entries" do
    post "Create meal entry" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :entry, in: :body, schema: {
        type: :object,
        properties: {
          entry: {
            type: :object,
            properties: {
              food_id: { type: :integer, nullable: true },
              occurred_on: { type: :string, format: :date },
              meal_slot: { type: :string },
              name: { type: :string },
              quantity: { type: :number },
              unit: { type: :string },
              calories: { type: :number },
              protein_g: { type: :number },
              carbs_g: { type: :number },
              fat_g: { type: :number }
            },
            required: %w[meal_slot]
          }
        },
        required: %w[entry]
      }
      response "201", "entry created" do
        let(:entry) do
          { entry: { food_id: food!.id, occurred_on: "2026-12-12", meal_slot: "lunch", quantity: 100 } }
        end
        run_test!
      end
    end
  end

  path "/nutrition/entries/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show meal entry" do
      tags "Nutrition"
      produces "application/json"
      response "200", "entry returned" do
        let(:id) { entry!.id }
        run_test!
      end
    end

    patch "Update meal entry" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :entry, in: :body, schema: {
        type: :object,
        properties: { entry: { type: :object, properties: { quantity: { type: :number }, meal_slot: { type: :string } } } }
      }
      response "200", "entry updated" do
        let(:id) { entry!.id }
        let(:entry) { { entry: { quantity: 150 } } }
        run_test!
      end
    end

    delete "Delete meal entry" do
      tags "Nutrition"
      response "204", "entry deleted" do
        let(:id) { entry!.id }
        run_test!
      end
    end
  end

  path "/nutrition/entries/copy" do
    post "Copy meal entries from another date" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          from_date: { type: :string, format: :date },
          to_date: { type: :string, format: :date },
          meal_slot: { type: :string, nullable: true }
        },
        required: %w[from_date to_date]
      }
      response "201", "entries copied" do
        before { entry!(Date.new(2026, 12, 12)) }
        let(:payload) { { from_date: "2026-12-12", to_date: "2026-12-13" } }
        run_test!
      end
    end
  end
end
