# frozen_string_literal: true

require "rails_helper"

RSpec.describe Auth::RedeemAccessLink do
  it "opens a persistent session for a valid access link" do
    users = instance_double(Auth::ActiveRecordUserRepository)
    access_links = instance_double(Auth::ActiveRecordAccessLinkRepository)
    sessions = instance_double(Auth::ActiveRecordSessionRepository)
    student = Auth::UserEntity.new(id: 9, name: "Student", email: "s@example.com", email_verified: true, role: "member")
    allow(access_links).to receive(:find_user_id_by_raw_token).with("raw-token").and_return(9)
    allow(users).to receive(:find_by_id).with(9).and_return(student)
    allow(sessions).to receive(:create_persistent).with(user_id: 9).and_return({ raw_token: "session" })

    result = described_class.new(users:, access_links:, sessions:).call(raw_token: "raw-token")

    expect(result.user).to eq(student)
    expect(result.raw_token).to eq("session")
  end

  it "raises when the access link is unknown" do
    users = instance_double(Auth::ActiveRecordUserRepository)
    access_links = instance_double(Auth::ActiveRecordAccessLinkRepository, find_user_id_by_raw_token: nil)
    sessions = instance_double(Auth::ActiveRecordSessionRepository)

    expect {
      described_class.new(users:, access_links:, sessions:).call(raw_token: "missing")
    }.to raise_error(Auth::UnauthorizedError, "Invalid access link")
  end
end
