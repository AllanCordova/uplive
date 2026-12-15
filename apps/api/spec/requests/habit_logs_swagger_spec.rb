# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Habit logs API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def habit!
    Habit.create!(user: current_user, title: "Read", schedule_days: [ Date.current.wday ], color: "green")
  end

  path "/habits/{habit_id}/check_ins" do
    parameter name: :habit_id, in: :path, type: :integer

    get "List habit check-ins" do
      tags "Habits"
      produces "application/json"
      parameter name: :from, in: :query, type: :string, required: true
      parameter name: :to, in: :query, type: :string, required: true

      response "200", "check-ins listed" do
        let(:habit_id) { habit!.id }
        let(:from) { Date.current.iso8601 }
        let(:to) { Date.current.iso8601 }
        before { HabitCheckIn.create!(habit_id:, occurred_on: Date.current, count: 1) }
        run_test!
      end
    end
  end

  path "/habits/{habit_id}/check_ins/{id}" do
    parameter name: :habit_id, in: :path, type: :integer
    parameter name: :id, in: :path, type: :string

    put "Set habit check-in" do
      tags "Habits"
      consumes "application/json"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { count: { type: :integer } }, required: %w[count]
      }

      response "200", "check-in saved" do
        let(:habit_id) { habit!.id }
        let(:id) { Date.current.iso8601 }
        let(:payload) { { count: 1 } }
        run_test!
      end
    end
  end

  path "/habits/{habit_id}/stats" do
    parameter name: :habit_id, in: :path, type: :integer

    get "Habit stats" do
      tags "Habits"
      produces "application/json"
      parameter name: :month, in: :query, type: :string, required: false
      parameter name: :today, in: :query, type: :string, required: false

      response "200", "stats returned" do
        let(:habit_id) { habit!.id }
        let(:month) { Date.current.strftime("%Y-%m") }
        run_test!
      end
    end
  end
end
