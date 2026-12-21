# frozen_string_literal: true

require "rails_helper"

RSpec.describe Teacher::CreateUserRoutine do
  it "creates the routine for the target user" do
    users = instance_double(Auth::ActiveRecordUserRepository)
    create_routine = instance_double(Workouts::CreateRoutine)
    student = Auth::UserEntity.new(id: 9, name: "Student", email: "s@example.com", email_verified: true, role: "member")
    allow(users).to receive(:find_by_id).with(9).and_return(student)
    allow(create_routine).to receive(:call).with(user_id: 9, name: "Push").and_return({ id: 3, name: "Push" })

    result = described_class.new(users:, create_routine:).call(user_id: 9, name: "Push")

    expect(result).to eq({ id: 3, name: "Push" })
  end

  it "raises when the target user is missing" do
    users = instance_double(Auth::ActiveRecordUserRepository, find_by_id: nil)
    create_routine = instance_double(Workouts::CreateRoutine)

    expect {
      described_class.new(users:, create_routine:).call(user_id: 9, name: "Push")
    }.to raise_error(Teacher::NotFoundError)
  end
end
