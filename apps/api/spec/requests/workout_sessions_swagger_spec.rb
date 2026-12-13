# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Workout sessions API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def session!
    exercise = Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
    routine = Routine.create!(user: current_user, name: "Push")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 8, target_weight: 40)
    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    JSON.parse(response.body)
  end

  path "/workout_sessions" do
    get "List workout sessions" do
      tags "Workouts"
      produces "application/json"
      parameter name: :status, in: :query, type: :string, required: false
      response "200", "sessions listed" do
        before { session! }
        run_test!
      end
    end

    post "Start workout session" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          routine_id: { type: :integer }, name: { type: :string }, occurred_on: { type: :string, format: :date }
        }
      }
      response "201", "session started" do
        let(:payload) do
          exercise = Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
          routine = Routine.create!(user: current_user, name: "Push")
          RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 8)
          { routine_id: routine.id }
        end
        run_test!
      end
    end
  end

  path "/workout_sessions/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show workout session" do
      tags "Workouts"
      produces "application/json"
      response "200", "session found" do
        let(:id) { session!["id"] }
        run_test!
      end
    end

    delete "Cancel workout session" do
      tags "Workouts"
      produces "application/json"
      response "200", "session cancelled" do
        let(:id) { session!["id"] }
        run_test!
      end
    end
  end

  path "/workout_sessions/{id}/complete" do
    parameter name: :id, in: :path, type: :integer

    post "Complete workout session" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { update_routine: { type: :boolean } }
      }
      response "200", "session completed" do
        let(:id) { session!["id"] }
        let(:payload) { { update_routine: true } }
        run_test!
      end
    end
  end

  path "/workout_sessions/{id}/sets/{set_id}" do
    parameter name: :id, in: :path, type: :integer
    parameter name: :set_id, in: :path, type: :integer

    patch "Update session set" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          weight: { type: :number }, reps: { type: :integer },
          duration_seconds: { type: :integer }, distance_km: { type: :number }, intensity: { type: :integer }
        }
      }
      response "200", "set updated" do
        let(:started) { session! }
        let(:id) { started["id"] }
        let(:set_id) { started["exercises"].first["sets"].first["id"] }
        let(:payload) { { weight: 42.5, reps: 8 } }
        run_test!
      end
    end
  end
end
