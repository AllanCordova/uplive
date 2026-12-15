# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Workout plan API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  path "/workout_rest_days" do
    get "List workout rest days" do
      tags "Workouts"
      produces "application/json"
      response "200", "rest days listed" do
        before { WorkoutRestDay.create!(user: current_user, occurred_on: Date.current) }
        run_test!
      end
    end
  end

  path "/workout_rest_days/{id}" do
    parameter name: :id, in: :path, type: :string

    put "Set workout rest day" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { rest: { type: :boolean } }, required: %w[rest]
      }
      response "200", "rest day updated" do
        let(:id) { Date.current.iso8601 }
        let(:payload) { { rest: true } }
        run_test!
      end
    end
  end
end
