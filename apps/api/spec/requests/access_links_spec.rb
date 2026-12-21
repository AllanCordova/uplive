# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Access links", type: :request do
  let!(:teacher) { create_user!(email: "teacher@example.com").tap { |user| user.update!(role: "teacher") } }
  let!(:student) { create_user!(email: "student@example.com", name: "Student") }

  def json
    JSON.parse(response.body)
  end

  it "signs the browser in from a teacher access link and keeps a persistent session" do
    sign_in_user!(teacher)
    post "/teacher/users/#{student.id}/access_link"
    token = json["url"].split("/").last

    delete "/sign_out"
    post "/access_links/redeem", params: { token: }, as: :json

    expect(response).to have_http_status(:ok)
    expect(json["email"]).to eq("student@example.com")
    expect(response.cookies["uplive_session"]).to be_present
    expect(Session.order(:id).last.expires_at).to be > 50.years.from_now

    get "/me"
    expect(response).to have_http_status(:ok)
    expect(json["id"]).to eq(student.id)
    expect(response.headers["Set-Cookie"]).to include("expires=")
  end

  it "rejects an unknown access link" do
    post "/access_links/redeem", params: { token: "missing" }, as: :json

    expect(response).to have_http_status(:unauthorized)
  end
end
