# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Body Weights & Adaptive Nutrition API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def weight!(date = Date.new(2026, 12, 14))
    BodyWeightLog.create!(user: current_user, occurred_on: date, weight_kg: 80.2, notes: "Morning")
  end

  path "/nutrition/body_weights" do
    get "List body weight logs with smoothed EMA trend" do
      tags "Nutrition"
      produces "application/json"
      parameter name: :days, in: :query, type: :integer, required: false
      parameter name: :end_date, in: :query, type: :string, required: false
      response "200", "body weights listed" do
        before { weight! }
        let(:days) { 90 }
        let(:end_date) { "2026-12-14" }
        run_test!
      end
    end
  end

  path "/nutrition/body_weights/{date}" do
    parameter name: :date, in: :path, type: :string, example: "2026-12-14"

    put "Create or update body weight for a date" do
      tags "Nutrition"
      consumes "application/json"
      produces "application/json"
      parameter name: :body_weight, in: :body, schema: {
        type: :object,
        properties: {
          body_weight: {
            type: :object,
            properties: {
              weight_kg: { type: :number, example: 80.2 },
              notes: { type: :string, nullable: true }
            },
            required: %w[weight_kg]
          }
        },
        required: %w[body_weight]
      }
      response "200", "body weight saved" do
        let(:date) { "2026-12-14" }
        let(:body_weight) { { body_weight: { weight_kg: 80.2, notes: "Fasted" } } }
        run_test!
      end
    end

    delete "Delete body weight for a date" do
      tags "Nutrition"
      response "204", "body weight deleted" do
        before { weight!(Date.new(2026, 12, 14)) }
        let(:date) { "2026-12-14" }
        run_test!
      end
    end
  end

  path "/nutrition/adaptive_suggestion" do
    get "Get adaptive calorie target suggestion" do
      tags "Nutrition"
      produces "application/json"
      parameter name: :date, in: :query, type: :string, required: false
      response "200", "adaptive suggestion returned" do
        let(:date) { "2026-12-14" }
        run_test!
      end
    end
  end
end
