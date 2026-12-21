# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Teacher user routines" do
  let(:student) { Auth::UserEntity.new(id: 9, name: "Student", email: "s@example.com", email_verified: true, role: "member") }
  let(:users) { instance_double(Auth::ActiveRecordUserRepository) }

  describe Teacher::ListUserRoutines do
    it "lists routines for the target user" do
      list_routines = instance_double(Workouts::ListRoutines)
      allow(users).to receive(:find_by_id).with(9).and_return(student)
      allow(list_routines).to receive(:call).with(user_id: 9, archived: false).and_return([ { id: 3, name: "Push" } ])

      result = described_class.new(users:, list_routines:).call(9)

      expect(result).to eq([ { id: 3, name: "Push" } ])
    end

    it "raises when the target user is missing" do
      list_routines = instance_double(Workouts::ListRoutines)
      allow(users).to receive(:find_by_id).with(9).and_return(nil)

      expect {
        described_class.new(users:, list_routines:).call(9)
      }.to raise_error(Teacher::NotFoundError)
    end
  end

  describe Teacher::ShowUserRoutine do
    it "shows a routine that belongs to the target user" do
      show_routine = instance_double(Workouts::ShowRoutine)
      allow(users).to receive(:find_by_id).with(9).and_return(student)
      allow(show_routine).to receive(:call).with(3, user_id: 9).and_return({ id: 3, name: "Push" })

      result = described_class.new(users:, show_routine:).call(user_id: 9, routine_id: 3)

      expect(result).to eq({ id: 3, name: "Push" })
    end

    it "raises when the target user is missing" do
      show_routine = instance_double(Workouts::ShowRoutine)
      allow(users).to receive(:find_by_id).with(9).and_return(nil)

      expect {
        described_class.new(users:, show_routine:).call(user_id: 9, routine_id: 3)
      }.to raise_error(Teacher::NotFoundError)
    end
  end

  describe Teacher::DestroyUserRoutine do
    it "deletes a routine that belongs to the target user" do
      destroy_routine = instance_double(Workouts::DestroyRoutine)
      allow(users).to receive(:find_by_id).with(9).and_return(student)
      allow(destroy_routine).to receive(:call).with(3, user_id: 9)

      described_class.new(users:, destroy_routine:).call(user_id: 9, routine_id: 3)

      expect(destroy_routine).to have_received(:call).with(3, user_id: 9)
    end

    it "raises when the target user is missing" do
      destroy_routine = instance_double(Workouts::DestroyRoutine)
      allow(users).to receive(:find_by_id).with(9).and_return(nil)

      expect {
        described_class.new(users:, destroy_routine:).call(user_id: 9, routine_id: 3)
      }.to raise_error(Teacher::NotFoundError)
    end
  end
end
