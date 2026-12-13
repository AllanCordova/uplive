# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Habits API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  def habit!(attrs = {})
    Habit.create!({ user: current_user, title: "Read", schedule_days: [ 1, 2, 3, 4, 5 ], color: "green" }.merge(attrs))
  end

  path "/habits" do
    get "List habits" do
      tags "Habits"
      produces "application/json"
      parameter name: :archived, in: :query, type: :boolean, required: false
      parameter name: :today, in: :query, type: :string, required: false

      response "200", "habits listed" do
        before { habit! }
        run_test!
      end
    end

    post "Create habit" do
      tags "Habits"
      consumes "application/json"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      parameter name: :habit, in: :body, schema: {
        type: :object,
        properties: {
          habit: {
            type: :object,
            properties: {
              title: { type: :string }, description: { type: :string }, color: { type: :string },
              category: { type: :string },
              schedule_days: { type: :array, items: { type: :integer } }, target_per_day: { type: :integer }
            },
            required: %w[title schedule_days]
          }
        },
        required: %w[habit]
      }

      response "201", "habit created" do
        let(:habit) { { habit: { title: "Meditate", schedule_days: [ 0, 6 ], color: "blue", target_per_day: 1 } } }
        run_test!
      end
    end
  end

  path "/habits/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show habit" do
      tags "Habits"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "habit found" do
        let(:id) { habit!.id }
        run_test!
      end
    end

    patch "Update habit" do
      tags "Habits"
      consumes "application/json"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      parameter name: :habit, in: :body, schema: {
        type: :object, properties: { habit: { type: :object, properties: { title: { type: :string }, category: { type: :string }, archived: { type: :boolean } } } }
      }
      response "200", "habit updated" do
        let(:id) { habit!.id }
        let(:habit) { { habit: { title: "Read more" } } }
        run_test!
      end
    end

    delete "Delete habit" do
      tags "Habits"
      response "204", "habit deleted" do
        let(:id) { habit!.id }
        run_test!
      end
    end
  end

  path "/habits/reorder" do
    patch "Reorder habits" do
      tags "Habits"
      consumes "application/json"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { ids: { type: :array, items: { type: :integer } } }, required: %w[ids]
      }
      response "200", "habits reordered" do
        let!(:first) { habit!(title: "First") }
        let!(:second) { habit!(title: "Second") }
        let(:payload) { { ids: [ second.id, first.id ] } }
        run_test!
      end
    end
  end

  path "/habits/overview" do
    get "Habits overview" do
      tags "Habits"
      produces "application/json"
      parameter name: :today, in: :query, type: :string, required: false
      response "200", "today overview" do
        before { habit!(schedule_days: [ Date.current.wday ]) }
        run_test!
      end
    end
  end
end
