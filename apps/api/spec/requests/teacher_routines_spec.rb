# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Teacher student routines", type: :request do
  let!(:teacher) { create_user!(email: "teacher@example.com").tap { |user| user.update!(role: "teacher") } }
  let!(:member) { create_user!(email: "member@example.com", name: "Member") }
  let!(:student) { create_user!(email: "student@example.com", name: "Student") }
  let!(:routine) { create_student_routine!(student, "Push") }

  def json
    JSON.parse(response.body)
  end

  def create_student_routine!(user, name)
    exercise = Exercise.create!(user:, name: "#{name} Press", measure_kind: "weight_reps")
    record = Routine.create!(user:, name:)
    RoutineExercise.create!(routine: record, exercise:, position: 0, target_sets: 3, target_reps: 8)
    record
  end

  describe "GET /teacher/users/:user_id/routines" do
    it "lists the student's routines for a teacher" do
      sign_in_user!(teacher)

      get "/teacher/users/#{student.id}/routines"

      expect(response).to have_http_status(:ok)
      expect(json.map { |row| row["name"] }).to eq([ "Push" ])
      expect(json.first["exercises"].first["exercise_name"]).to eq("Push Press")
    end

    it "forbids a member" do
      sign_in_user!(member)

      get "/teacher/users/#{student.id}/routines"

      expect(response).to have_http_status(:forbidden)
    end

    it "returns 404 when the user is missing" do
      sign_in_user!(teacher)

      get "/teacher/users/0/routines"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /teacher/users/:user_id/routines/:id" do
    it "shows a routine that belongs to the student" do
      sign_in_user!(teacher)

      get "/teacher/users/#{student.id}/routines/#{routine.id}"

      expect(response).to have_http_status(:ok)
      expect(json["name"]).to eq("Push")
    end

    it "returns 404 when the routine belongs to another user" do
      sign_in_user!(teacher)
      foreign = create_student_routine!(teacher, "Teacher Push")

      get "/teacher/users/#{student.id}/routines/#{foreign.id}"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "DELETE /teacher/users/:user_id/routines/:id" do
    it "deletes the student's routine" do
      sign_in_user!(teacher)

      delete "/teacher/users/#{student.id}/routines/#{routine.id}"

      expect(response).to have_http_status(:no_content)
      expect(Routine.find_by(id: routine.id)).to be_nil
    end

    it "forbids a member from deleting a student's routine" do
      sign_in_user!(member)

      delete "/teacher/users/#{student.id}/routines/#{routine.id}"

      expect(response).to have_http_status(:forbidden)
      expect(Routine.find_by(id: routine.id)).to be_present
    end
  end
end
