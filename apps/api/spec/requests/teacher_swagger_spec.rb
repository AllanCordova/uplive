# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Teacher API", type: :request do
  let!(:teacher) { create_user!(email: "teacher@example.com").tap { |user| user.update!(role: "teacher") } }
  let!(:student) { create_user!(email: "student@example.com", name: "Student") }

  before { sign_in_user!(teacher) }

  path "/teacher/users" do
    get "List users" do
      tags "Teacher"
      produces "application/json"
      response "200", "users listed" do
        run_test!
      end
    end
  end

  path "/teacher/users/{id}" do
    get "Show user" do
      tags "Teacher"
      produces "application/json"
      parameter name: :id, in: :path, type: :integer
      response "200", "user found" do
        let(:id) { student.id }
        run_test!
      end
    end
  end

  path "/teacher/users/{id}/exercises" do
    get "List a user's exercises" do
      tags "Teacher"
      produces "application/json"
      parameter name: :id, in: :path, type: :integer
      response "200", "exercises listed" do
        let(:id) { student.id }
        run_test!
      end
    end
  end

  path "/teacher/users/{id}/habits" do
    get "List a user's habits" do
      tags "Teacher"
      produces "application/json"
      parameter name: :id, in: :path, type: :integer
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "habits listed" do
        let(:id) { student.id }
        run_test!
      end
    end
  end

  path "/teacher/users/{user_id}/routines" do
    get "List a user's routines" do
      tags "Teacher"
      produces "application/json"
      parameter name: :user_id, in: :path, type: :integer
      response "200", "routines listed" do
        let(:user_id) { student.id }
        run_test!
      end
    end

    post "Create a routine for a user" do
      tags "Teacher"
      consumes "application/json"
      produces "application/json"
      parameter name: :user_id, in: :path, type: :integer
      parameter name: :routine, in: :body, schema: {
        type: :object,
        properties: {
          routine: {
            type: :object,
            properties: {
              name: { type: :string },
              notes: { type: :string },
              repeats: { type: :boolean },
              habit_id: { type: :integer, nullable: true },
              schedule_days: { type: :array, items: { type: :integer } },
              exercises: {
                type: :array,
                items: {
                  type: :object,
                  properties: {
                    exercise_id: { type: :integer },
                    target_sets: { type: :integer },
                    target_reps: { type: :integer },
                    target_weight: { type: :number }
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
        let(:user_id) { student.id }
        let(:routine) do
          exercise = Exercise.create!(user: student, name: "Bench Press", measure_kind: "weight_reps")
          {
            routine: {
              name: "Push",
              exercises: [ { exercise_id: exercise.id, target_sets: 3, target_reps: 8 } ]
            }
          }
        end
        run_test!
      end
    end
  end

  path "/teacher/users/{user_id}/routines/{id}" do
    get "Show a user's routine" do
      tags "Teacher"
      produces "application/json"
      parameter name: :user_id, in: :path, type: :integer
      parameter name: :id, in: :path, type: :integer
      response "200", "routine found" do
        let(:user_id) { student.id }
        let(:id) { Routine.create!(user: student, name: "Push").id }
        run_test!
      end
    end

    delete "Delete a user's routine" do
      tags "Teacher"
      parameter name: :user_id, in: :path, type: :integer
      parameter name: :id, in: :path, type: :integer
      response "204", "routine deleted" do
        let(:user_id) { student.id }
        let(:id) { Routine.create!(user: student, name: "Push").id }
        run_test!
      end
    end
  end

  path "/teacher/users/{id}/access_link" do
    post "Create an access link" do
      tags "Teacher"
      produces "application/json"
      parameter name: :id, in: :path, type: :integer
      response "201", "access link created" do
        let(:id) { student.id }
        run_test!
      end
    end
  end
end
