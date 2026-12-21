# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Objectives API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  path "/objectives" do
    get "Show objective profile" do
      tags "Objectives"
      produces "application/json"

      response "200", "profile" do
        run_test!
      end
    end

    patch "Save an objective draft" do
      tags "Objectives"
      consumes "application/json"
      produces "application/json"
      parameter name: :objective, in: :body, schema: {
        type: :object,
        properties: {
          status: { type: :string },
          answers: { type: :object }
        }
      }

      response "200", "draft saved" do
        let(:objective) { { status: "dismissed", answers: { step: "welcome" } } }
        run_test!
      end
    end
  end

  path "/objectives/apply" do
    post "Apply objectives once" do
      tags "Objectives"
      consumes "application/json"
      produces "application/json"
      parameter name: :objective, in: :body, schema: {
        type: :object,
        properties: { answers: { type: :object } }
      }

      response "200", "applied" do
        let(:objective) do
          { answers: { habits_skipped: true, workouts_skipped: true, nutrition_skipped: true } }
        end
        run_test!
      end
    end
  end
end
