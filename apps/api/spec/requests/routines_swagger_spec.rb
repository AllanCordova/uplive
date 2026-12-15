# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Routines API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def exercise!
    Exercise.create!(user: current_user, name: "Bench Press", measure_kind: "weight_reps")
  end

  def routine!
    record = Routine.create!(user: current_user, name: "Push")
    RoutineExercise.create!(routine: record, exercise: exercise!, position: 0, target_sets: 3, target_reps: 8)
    record
  end

  path "/routines" do
    get "List routines" do
      tags "Workouts"
      produces "application/json"
      parameter name: :archived, in: :query, type: :boolean, required: false
      response "200", "routines listed" do
        before { routine! }
        run_test!
      end
    end

    post "Create routine" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :routine, in: :body, schema: {
        type: :object,
        properties: {
          routine: {
            type: :object,
            properties: {
              name: { type: :string }, notes: { type: :string }, repeats: { type: :boolean },
              habit_id: { type: :integer, nullable: true },
              schedule_days: { type: :array, items: { type: :integer } },
              exercises: {
                type: :array,
                items: {
                  type: :object,
                  properties: {
                    exercise_id: { type: :integer }, target_sets: { type: :integer },
                    target_reps: { type: :integer }, target_weight: { type: :number },
                    target_duration_seconds: { type: :integer }, target_distance_km: { type: :number },
                    target_intensity: { type: :integer }
                  }
                }
              }
            },
            required: %w[name]
          }
        },
        required: %w[routine]
      }
      response "201", "routine created" do
        let(:routine) do
          { routine: { name: "Push", schedule_days: [ 1, 3, 5 ], exercises: [ { exercise_id: exercise!.id, target_sets: 3, target_reps: 8 } ] } }
        end
        run_test!
      end
    end
  end

  path "/routines/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show routine" do
      tags "Workouts"
      produces "application/json"
      response "200", "routine found" do
        let(:id) { routine!.id }
        run_test!
      end
    end

    patch "Update routine" do
      tags "Workouts"
      consumes "application/json"
      produces "application/json"
      parameter name: :routine, in: :body, schema: {
        type: :object,
        properties: {
          routine: {
            type: :object,
            properties: {
              name: { type: :string },
              notes: { type: :string },
              habit_id: { type: :integer, nullable: true }
            }
          }
        }
      }
      response "200", "routine updated" do
        let(:id) { routine!.id }
        let(:routine) { { routine: { name: "Push day", notes: "Upper body" } } }
        run_test!
      end
    end

    delete "Delete routine" do
      tags "Workouts"
      response "204", "routine deleted" do
        let(:id) { routine!.id }
        run_test!
      end
    end
  end
end
