# frozen_string_literal: true

require "swagger_helper"

USER_SCHEMA = {
  type: :object,
  properties: {
    id: { type: :integer },
    name: { type: :string },
    email: { type: :string },
    email_verified: { type: :boolean },
    role: { type: :string, enum: %w[member teacher] }
  },
  required: %w[id name email email_verified role]
}.freeze

RSpec.describe "Auth API", type: :request do
  path "/access_links/redeem" do
    post "Redeem an access link" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: { token: { type: :string } },
        required: %w[token]
      }
      response "200", "session created" do
        let(:payload) do
          teacher = create_user!(email: "teacher-link@example.com").tap { |user| user.update!(role: "teacher") }
          student = create_user!(email: "student-link@example.com", name: "Student")
          sign_in_user!(teacher)
          post "/teacher/users/#{student.id}/access_link"
          token = JSON.parse(response.body)["url"].split("/").last
          delete "/sign_out"
          { token: }
        end
        run_test!
      end
    end
  end

  path "/sign_up" do
    post "Sign up" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          user: {
            type: :object,
            properties: {
              name: { type: :string },
              email: { type: :string },
              password: { type: :string },
              password_confirmation: { type: :string }
            },
            required: %w[name email password password_confirmation]
          }
        },
        required: %w[user]
      }

      response "201", "account created" do
        schema USER_SCHEMA
        let(:payload) do
          {
            user: {
              name: "Ada",
              email: "ada@example.com",
              password: "password1",
              password_confirmation: "password1"
            }
          }
        end
        run_test!
      end
    end
  end

  path "/sign_in" do
    post "Sign in" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          session: {
            type: :object,
            properties: {
              email: { type: :string },
              password: { type: :string }
            },
            required: %w[email password]
          }
        },
        required: %w[session]
      }

      response "200", "signed in" do
        schema USER_SCHEMA
        before { create_user!(email: "ada@example.com", password: "password1") }
        let(:payload) do
          { session: { email: "ada@example.com", password: "password1" } }
        end
        run_test!
      end
    end
  end

  path "/me" do
    get "Current user" do
      tags "Auth"
      produces "application/json"

      response "200", "current user" do
        schema USER_SCHEMA
        before { sign_in_user!(create_user!) }
        run_test!
      end
    end
  end

  path "/sign_out" do
    delete "Sign out" do
      tags "Auth"

      response "204", "signed out" do
        before { sign_in_user!(create_user!) }
        run_test!
      end
    end
  end
end
