# frozen_string_literal: true

require "swagger_helper"

RSpec.describe "Routine covers API", type: :request do
  let!(:current_user) { create_user! }
  before { sign_in_user!(current_user) }

  path "/routines/{id}/cover" do
    parameter name: :id, in: :path, type: :integer

    post "Upload routine cover" do
      tags "Workouts"
      consumes "multipart/form-data"
      produces "application/json"
      parameter name: :cover, in: :formData, type: :file, required: true

      response "200", "cover uploaded" do
        let(:id) { Routine.create!(user: current_user, name: "Push").id }
        let(:cover) { fixture_file_upload("cover.png", "image/png") }
        run_test!
      end
    end
  end

  path "/routine_covers/{filename}" do
    parameter name: :filename, in: :path, type: :string

    get "Show routine cover" do
      tags "Workouts"
      produces "image/png"

      response "200", "cover image" do
        let(:filename) do
          routine = Routine.create!(user: current_user, name: "Push")
          post "/routines/#{routine.id}/cover", params: { cover: fixture_file_upload("cover.png", "image/png") }
          JSON.parse(response.body)["cover_url"].split("/").last
        end
        run_test!
      end
    end
  end
end
