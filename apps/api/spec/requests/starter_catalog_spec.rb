# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Starter catalog", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  it "promotes a matching custom exercise to a built-in catalog item" do
    exercise = Exercise.create!(
      user: current_user, name: "Hip Thrust", measure_kind: "weight_reps", custom: true, home: false
    )

    get "/exercises"
    listed = JSON.parse(response.body).find { |row| row["id"] == exercise.id }
    expect(listed["custom"]).to be(false)
    expect(listed["home"]).to be(false)
    expect(listed["gif_url"]).to include("barbell-hip-thrust.gif")

    delete "/exercises/#{exercise.id}"
    expect(response).to have_http_status(:unprocessable_content)
    expect(JSON.parse(response.body)["errors"]).to include("Built-in exercises cannot be deleted")
  end

  it "lets a custom exercise be marked as a home movement" do
    post "/exercises", params: {
      exercise: { name: "Hallway Carry", measure_kind: "duration", home: true }
    }, as: :json

    expect(response).to have_http_status(:created)
    expect(JSON.parse(response.body)["home"]).to be(true)
    expect(JSON.parse(response.body)["custom"]).to be(true)
  end
end
