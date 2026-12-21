# frozen_string_literal: true

require "rails_helper"

RSpec.describe Teacher::CreateAccessLink do
  it "returns a web access URL for an existing user" do
    users = instance_double(Auth::ActiveRecordUserRepository)
    access_links = instance_double(Auth::ActiveRecordAccessLinkRepository)
    student = Auth::UserEntity.new(id: 9, name: "Student", email: "s@example.com", email_verified: true, role: "member")
    allow(users).to receive(:find_by_id).with(9).and_return(student)
    allow(access_links).to receive(:replace_for_user).with(user_id: 9).and_return("raw-token")

    result = described_class.new(users:, access_links:, web_origin: "http://localhost:5173").call(9)

    expect(result).to eq({ url: "http://localhost:5173/access/raw-token" })
  end

  it "raises when the target user is missing" do
    users = instance_double(Auth::ActiveRecordUserRepository, find_by_id: nil)
    access_links = instance_double(Auth::ActiveRecordAccessLinkRepository)

    expect {
      described_class.new(users:, access_links:, web_origin: "http://localhost:5173").call(9)
    }.to raise_error(Teacher::NotFoundError)
  end
end
