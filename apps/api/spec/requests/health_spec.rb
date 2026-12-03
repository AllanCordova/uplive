# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Health", type: :request do
  path "/up" do
    get "Health check" do
      tags "Health"
      produces "text/html"
      description "Returns 200 when the API is up"

      response "200", "API is healthy" do
        run_test!
      end
    end
  end
end
