# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Auth account API", type: :request do
  path "/email_verification" do
    post "Verify email" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { token: { type: :string } }, required: %w[token]
      }

      response "200", "email verified" do
        let(:payload) { { token: AuthComposition.users.issue_email_verification!(create_user!(verified: false).id) } }
        run_test!
      end
    end
  end

  path "/email_verification/resend" do
    post "Resend verification email" do
      tags "Auth"
      produces "application/json"

      response "200", "verification resent" do
        before { sign_in_user!(create_user!(verified: false)) }
        run_test!
      end
    end
  end

  path "/password_reset" do
    post "Request password reset" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object, properties: { email: { type: :string } }, required: %w[email]
      }

      response "200", "reset email requested" do
        let(:payload) { { email: "missing@example.com" } }
        run_test!
      end
    end

    patch "Reset password" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          token: { type: :string },
          password: { type: :string },
          password_confirmation: { type: :string }
        },
        required: %w[token password password_confirmation]
      }

      response "200", "password reset" do
        let(:user) { create_user! }
        let(:payload) do
          issued = AuthComposition.users.issue_password_reset!(user.email)
          { token: issued.fetch(:raw_token), password: "password2", password_confirmation: "password2" }
        end
        run_test!
      end
    end
  end

  path "/password" do
    patch "Change password" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          password: {
            type: :object,
            properties: {
              current_password: { type: :string },
              password: { type: :string },
              password_confirmation: { type: :string }
            },
            required: %w[current_password password password_confirmation]
          }
        },
        required: %w[password]
      }

      response "200", "password changed" do
        before { sign_in_user!(create_user!(password: "password1")) }
        let(:payload) do
          { password: { current_password: "password1", password: "password2", password_confirmation: "password2" } }
        end
        run_test!
      end
    end
  end

  path "/account" do
    patch "Update account" do
      tags "Auth"
      consumes "application/json"
      produces "application/json"
      parameter name: :payload, in: :body, schema: {
        type: :object,
        properties: {
          account: {
            type: :object,
            properties: { name: { type: :string }, email: { type: :string } },
            required: %w[name email]
          }
        },
        required: %w[account]
      }

      response "200", "account updated" do
        before { sign_in_user!(create_user!(email: "ada@example.com", name: "Ada")) }
        let(:payload) { { account: { name: "Ada Lovelace", email: "ada@example.com" } } }
        run_test!
      end
    end

    delete "Delete account" do
      tags "Auth"

      response "204", "account deleted" do
        before { sign_in_user!(create_user!) }
        run_test!
      end
    end
  end
end
