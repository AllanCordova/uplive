# frozen_string_literal: true

require "swagger_helper"

TASK_SCHEMA = {
  type: :object,
  properties: {
    id: { type: :integer },
    title: { type: :string },
    description: { type: :string, nullable: true },
    position: { type: :integer },
    created_at: { type: :string, format: :"date-time" },
    updated_at: { type: :string, format: :"date-time" }
  },
  required: %w[id title position created_at updated_at]
}.freeze

RSpec.describe "Tasks", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  path "/tasks" do
    get "List tasks" do
      tags "Tasks"
      produces "application/json"

      response "200", "tasks listed" do
        schema type: :array, items: TASK_SCHEMA

        before do
          Task.create!(user: current_user, title: "One", description: "First task")
          other = create_user!(email: "other@example.com")
          Task.create!(user: other, title: "Hidden")
        end

        run_test! do |response|
          body = JSON.parse(response.body)
          expect(body.length).to eq(1)
          expect(body.first["title"]).to eq("One")
        end
      end
    end

    post "Create task" do
      tags "Tasks"
      consumes "application/json"
      produces "application/json"
      parameter name: :task, in: :body, schema: {
        type: :object,
        properties: {
          task: {
            type: :object,
            properties: {
              title: { type: :string },
              description: { type: :string, nullable: true }
            },
            required: %w[title]
          }
        },
        required: %w[task]
      }

      response "201", "task created" do
        let(:task) { { task: { title: "Write tests", description: "Cover CRUD" } } }

        run_test! do |response|
          body = JSON.parse(response.body)
          expect(body["title"]).to eq("Write tests")
          expect(body["description"]).to eq("Cover CRUD")
          expect(Task.find(body["id"]).user_id).to eq(current_user.id)
        end
      end

      response "422", "invalid task" do
        let(:task) { { task: { title: "" } } }

        run_test! do |response|
          body = JSON.parse(response.body)
          expect(body["errors"]).to include("Title can't be blank")
        end
      end
    end
  end

  path "/tasks/{id}" do
    parameter name: :id, in: :path, type: :integer

    get "Show task" do
      tags "Tasks"
      produces "application/json"

      response "200", "task found" do
        let(:existing) { Task.create!(user: current_user, title: "Shown") }
        let(:id) { existing.id }

        run_test! do |response|
          expect(JSON.parse(response.body)["title"]).to eq("Shown")
        end
      end

      response "404", "task missing" do
        let(:id) { 0 }

        run_test!
      end

      response "404", "another user's task" do
        let(:existing) do
          other = create_user!(email: "owner@example.com")
          Task.create!(user: other, title: "Private")
        end
        let(:id) { existing.id }

        run_test!
      end
    end

    patch "Update task" do
      tags "Tasks"
      consumes "application/json"
      produces "application/json"
      parameter name: :task, in: :body, schema: {
        type: :object,
        properties: {
          task: {
            type: :object,
            properties: {
              title: { type: :string },
              description: { type: :string, nullable: true }
            }
          }
        }
      }

      response "200", "task updated" do
        let(:existing) { Task.create!(user: current_user, title: "Old") }
        let(:id) { existing.id }
        let(:task) { { task: { title: "New", description: "Updated" } } }

        run_test! do |response|
          body = JSON.parse(response.body)
          expect(body["title"]).to eq("New")
          expect(body["description"]).to eq("Updated")
        end
      end
    end

    delete "Delete task" do
      tags "Tasks"

      response "204", "task deleted" do
        let(:existing) { Task.create!(user: current_user, title: "Gone") }
        let(:id) { existing.id }

        run_test! do
          expect(Task.exists?(existing.id)).to be(false)
        end
      end
    end
  end

  path "/tasks/reorder" do
    patch "Reorder tasks" do
      tags "Tasks"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          ids: { type: :array, items: { type: :integer } }
        },
        required: %w[ids]
      }

      response "200", "tasks reordered" do
        let!(:first) { Task.create!(user: current_user, title: "First") }
        let!(:second) { Task.create!(user: current_user, title: "Second") }
        let(:payload) { { ids: [ second.id, first.id ] } }

        run_test! do |response|
          body = JSON.parse(response.body)
          expect(body.map { |task| task["id"] }).to eq([ second.id, first.id ])
        end
      end
    end
  end

  path "/tasks/all" do
    delete "Delete all tasks" do
      tags "Tasks"

      response "204", "all tasks deleted" do
        before do
          Task.create!(user: current_user, title: "One")
          Task.create!(user: current_user, title: "Two")
          other = create_user!(email: "keep@example.com")
          Task.create!(user: other, title: "Keep")
        end

        run_test! do
          expect(Task.where(user: current_user).count).to eq(0)
          expect(Task.where.not(user: current_user).count).to eq(1)
        end
      end
    end
  end
end
