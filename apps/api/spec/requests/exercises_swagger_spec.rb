# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Exercises API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def exercise!
    Exercise.create!(user: current_user, name: "Custom Press", measure_kind: "weight_reps")
  end

  path "/exercises" do
    get "List exercises" do
      tags "Workouts"
      produces "application/json"
      parameter name: :archived, in: :query, type: :boolean, required: false
      response "200", "exercises listed" do
        run_test!
      end
    end

    post "Create exercise" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :exercise, in: :body, schema: {
        type: :object,
        properties: {
          exercise: {
            type: :object,
            properties: {
              name: { type: :string }, measure_kind: { type: :string }, activity_kind: { type: :string },
              muscle_group: { type: :string }, description: { type: :string }, gif_url: { type: :string },
              supports_distance: { type: :boolean }, home: { type: :boolean }
            },
            required: %w[name]
          }
        },
        required: %w[exercise]
      }
      response "201", "exercise created" do
        let(:exercise) { { exercise: { name: "Squat", measure_kind: "weight_reps" } } }
        run_test!
      end
    end
  end

  path "/exercises/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show exercise" do
      tags "Workouts"
      produces "application/json"
      response "200", "exercise found" do
        let(:id) { exercise!.id }
        run_test!
      end
    end

    patch "Update exercise" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :exercise, in: :body, schema: {
        type: :object,
        properties: {
          exercise: {
            type: :object,
            properties: {
              name: { type: :string }, measure_kind: { type: :string }, activity_kind: { type: :string },
              muscle_group: { type: :string }, description: { type: :string }, gif_url: { type: :string },
              supports_distance: { type: :boolean }, home: { type: :boolean }
            }
          }
        }
      }
      response "200", "exercise updated" do
        let(:id) { exercise!.id }
        let(:exercise) { { exercise: { name: "Custom Press 2" } } }
        run_test!
      end
    end

    delete "Delete exercise" do
      tags "Workouts"
      response "204", "exercise deleted" do
        let(:id) { exercise!.id }
        run_test!
      end
    end
  end
end
