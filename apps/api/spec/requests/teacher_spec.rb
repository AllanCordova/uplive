# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Teacher", type: :request do
  let!(:teacher) { create_user!(email: "teacher@example.com").tap { |user| user.update!(role: "teacher") } }
  let!(:member) { create_user!(email: "member@example.com", name: "Member") }
  let!(:student) { create_user!(email: "student@example.com", name: "Student") }

  def json
    JSON.parse(response.body)
  end

  describe "GET /teacher/users" do
    it "lists users for a teacher" do
      sign_in_user!(teacher)

      get "/teacher/users"

      expect(response).to have_http_status(:ok)
      expect(json.map { |row| row["email"] }).to include("teacher@example.com", "student@example.com")
      expect(json.first.keys).to include("id", "name", "email", "role")
    end

    it "forbids a member" do
      sign_in_user!(member)

      get "/teacher/users"

      expect(response).to have_http_status(:forbidden)
      expect(json["error"]).to eq("Teacher permission required")
    end
  end

  describe "POST /teacher/users/:user_id/routines" do
    it "creates a routine on the target user" do
      sign_in_user!(teacher)
      exercise = Exercise.create!(user: student, name: "Bench Press", measure_kind: "weight_reps")

      post "/teacher/users/#{student.id}/routines", params: {
        routine: {
          name: "Push",
          schedule_days: [ 1, 3, 5 ],
          exercises: [ { exercise_id: exercise.id, target_sets: 3, target_reps: 8, target_weight: 40 } ]
        }
      }, as: :json

      expect(response).to have_http_status(:created)
      expect(json["name"]).to eq("Push")
      expect(Routine.find(json["id"]).user_id).to eq(student.id)
      expect(teacher.routines).to be_empty
    end

    it "forbids a member from creating a routine for someone else" do
      sign_in_user!(member)
      exercise = Exercise.create!(user: student, name: "Bench Press", measure_kind: "weight_reps")

      post "/teacher/users/#{student.id}/routines", params: {
        routine: {
          name: "Push",
          exercises: [ { exercise_id: exercise.id, target_sets: 3, target_reps: 8 } ]
        }
      }, as: :json

      expect(response).to have_http_status(:forbidden)
      expect(student.routines).to be_empty
    end

    it "creates an access link for a teacher and rejects a member" do
      sign_in_user!(teacher)

      post "/teacher/users/#{student.id}/access_link"

      expect(response).to have_http_status(:created)
      expect(json["url"]).to include("/access/")

      sign_in_user!(member)
      post "/teacher/users/#{student.id}/access_link"
      expect(response).to have_http_status(:forbidden)
    end

    it "rejects an exercise that does not belong to the target user" do
      sign_in_user!(teacher)
      foreign = Exercise.create!(user: teacher, name: "Teacher Press", measure_kind: "weight_reps")

      post "/teacher/users/#{student.id}/routines", params: {
        routine: {
          name: "Push",
          exercises: [ { exercise_id: foreign.id, target_sets: 3, target_reps: 8 } ]
        }
      }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
    end
  end
end
