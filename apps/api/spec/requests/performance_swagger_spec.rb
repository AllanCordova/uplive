# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Performance API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  path "/performance/settings" do
    get "Read energy balance settings" do
      tags "Performance"
      produces "application/json"
      response "200", "settings returned" do
        run_test!
      end
    end

    patch "Update energy balance settings" do
      tags "Performance"
      consumes "application/json"
      produces "application/json"
      parameter name: :settings, in: :body, schema: {
        type: :object,
        properties: {
          settings: {
            type: :object,
            properties: {
              sex: { type: :string, nullable: true, enum: %w[male female] },
              age_years: { type: :integer, nullable: true },
              height_cm: { type: :number, nullable: true },
              include_workout_calories_in_target: { type: :boolean }
            }
          }
        },
        required: %w[settings]
      }
      response "200", "settings saved" do
        let(:settings) { { settings: { sex: "male", age_years: 30, height_cm: 180 } } }
        run_test!
      end
    end
  end

  path "/performance/energy_balance" do
    get "Week energy balance of eaten calories versus estimated spent calories" do
      tags "Performance"
      produces "application/json"
      parameter name: :from, in: :query, type: :string, required: false
      parameter name: :to, in: :query, type: :string, required: false
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "energy balance returned" do
        let(:from) { "2026-12-14" }
        let(:to) { "2026-12-20" }
        run_test!
      end
    end
  end

  path "/performance/sports" do
    get "Sport and cardio practice levels from logged duration" do
      tags "Performance"
      produces "application/json"
      response "200", "practice returned" do
        run_test!
      end
    end
  end

  path "/performance/life" do
    get "Life attributes, rust, and the active season" do
      tags "Performance"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "life picture returned" do
        let(:today) { "2026-12-16" }
        run_test!
      end
    end
  end

  path "/performance/strength" do
    get "Strength score for the last 28 days and muscle stimulus for the last 7 days" do
      tags "Performance"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "strength progress returned" do
        let(:today) { "2026-12-15" }
        run_test!
      end
    end
  end
end
