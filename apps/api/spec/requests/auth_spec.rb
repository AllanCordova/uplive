# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Auth", type: :request do
  describe "POST /sign_up" do
    it "creates a user, session cookie, and sends verification email" do
      expect {
        post "/sign_up", params: {
          user: {
            name: "Ada",
            email: "ada@example.com",
            password: "password1",
            password_confirmation: "password1"
          }
        }, as: :json
      }.to change(User, :count).by(1)
        .and change(Session, :count).by(1)
        .and change { ActionMailer::Base.deliveries.size }.by(1)

      expect(response).to have_http_status(:created)
      expect(cookies[AuthenticatesRequests::SESSION_COOKIE]).to be_present
      expect(JSON.parse(response.body)).to include(
        "email" => "ada@example.com",
        "email_verified" => false
      )
    end
  end

  describe "POST /sign_in" do
    it "signs in with email and password" do
      create_user!(email: "ada@example.com", password: "password1")

      post "/sign_in", params: {
        session: { email: "ada@example.com", password: "password1" }
      }, as: :json

      expect(response).to have_http_status(:ok)
      expect(cookies[AuthenticatesRequests::SESSION_COOKIE]).to be_present
    end

    it "returns a generic error for bad credentials" do
      create_user!(email: "ada@example.com", password: "password1")

      post "/sign_in", params: {
        session: { email: "ada@example.com", password: "wrong-password" }
      }, as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(JSON.parse(response.body)["error"]).to eq("Invalid email or password")
    end
  end

  describe "GET /me" do
    it "returns the current user" do
      user = create_user!
      sign_in_user!(user)

      get "/me", as: :json

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["email"]).to eq(user.email)
    end
  end

  describe "DELETE /sign_out" do
    it "clears the session" do
      user = create_user!
      sign_in_user!(user)

      delete "/sign_out", as: :json

      expect(response).to have_http_status(:no_content)
      expect(Session.count).to eq(0)
    end
  end

  describe "email verification" do
    it "verifies with a valid token" do
      user = create_user!(verified: false)
      raw = AuthComposition.users.issue_email_verification!(user.id)

      post "/email_verification", params: { token: raw }, as: :json

      expect(response).to have_http_status(:ok)
      expect(user.reload.email_verified?).to be(true)
    end

    it "resends verification for the current user" do
      user = create_user!(verified: false)
      sign_in_user!(user)

      expect {
        post "/email_verification/resend", as: :json
      }.to change { ActionMailer::Base.deliveries.size }.by(1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "password reset" do
    it "always returns a generic message" do
      post "/password_reset", params: { email: "missing@example.com" }, as: :json

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)["message"]).to eq(
        "Password reset email sent"
      )
    end

    it "resets the password with a valid token" do
      user = create_user!(password: "password1")
      issued = AuthComposition.users.issue_password_reset!(user.email)

      patch "/password_reset", params: {
        token: issued.fetch(:raw_token),
        password: "password2",
        password_confirmation: "password2"
      }, as: :json

      expect(response).to have_http_status(:ok)
      expect(user.reload.authenticate("password2")).to be_truthy
    end
  end

  describe "PATCH /password" do
    it "changes password for the authenticated user" do
      user = create_user!(password: "password1")
      sign_in_user!(user)

      patch "/password", params: {
        password: {
          current_password: "password1",
          password: "password2",
          password_confirmation: "password2"
        }
      }, as: :json

      expect(response).to have_http_status(:ok)
      expect(user.reload.authenticate("password2")).to be_truthy
      expect(Session.count).to eq(0)
    end
  end

  describe "PATCH /account" do
    it "renames the account and keeps the email verified" do
      user = create_user!(email: "ada@example.com", name: "Ada")
      sign_in_user!(user)

      patch "/account", params: {
        account: { name: "Ada Lovelace", email: "ada@example.com" }
      }, as: :json

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)).to include("name" => "Ada Lovelace", "email_verified" => true)
      expect(user.reload.name).to eq("Ada Lovelace")
    end

    it "asks for verification again when the email changes" do
      user = create_user!(email: "ada@example.com")
      sign_in_user!(user)

      expect {
        patch "/account", params: {
          account: { name: "Ada", email: "ada.lovelace@example.com" }
        }, as: :json
      }.to change { ActionMailer::Base.deliveries.size }.by(1)

      expect(response).to have_http_status(:ok)
      expect(JSON.parse(response.body)).to include(
        "email" => "ada.lovelace@example.com",
        "email_verified" => false
      )
    end
  end

  describe "DELETE /account" do
    it "deletes the authenticated user and clears the session" do
      user = create_user!
      sign_in_user!(user)

      expect {
        delete "/account", as: :json
      }.to change(User, :count).by(-1)

      expect(response).to have_http_status(:no_content)
      expect(Session.count).to eq(0)
      expect(User.exists?(user.id)).to be(false)
    end
  end
end
