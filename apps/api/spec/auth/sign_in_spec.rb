# frozen_string_literal: true

require "rails_helper"

RSpec.describe Auth::SignIn do
  it "returns a session for valid credentials" do
    users = instance_double(Auth::ActiveRecordUserRepository)
    sessions = instance_double(Auth::ActiveRecordSessionRepository)
    user = Auth::UserEntity.new(id: 1, name: "Ada", email: "ada@example.com", email_verified: true, role: "member")
    allow(users).to receive(:authenticate).with(email: "ada@example.com", password: "password1").and_return(user)
    allow(sessions).to receive(:create).with(user_id: 1).and_return({ raw_token: "raw" })

    result = described_class.new(users:, sessions:).call(email: "ada@example.com", password: "password1")
    expect(result.user).to eq(user)
    expect(result.raw_token).to eq("raw")
  end

  it "raises a generic unauthorized error for bad credentials" do
    users = instance_double(Auth::ActiveRecordUserRepository, authenticate: nil)
    sessions = instance_double(Auth::ActiveRecordSessionRepository)

    expect {
      described_class.new(users:, sessions:).call(email: "x@y.com", password: "nope")
    }.to raise_error(Auth::UnauthorizedError, Auth::SignIn::GENERIC_FAILURE)
  end
end
