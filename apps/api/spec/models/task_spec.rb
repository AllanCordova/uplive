# frozen_string_literal: true

require "rails_helper"

RSpec.describe Task, type: :model do
  let(:user) { User.create!(name: "Ada", email: "ada@example.com", password: "password1") }
  let(:other) { User.create!(name: "Other", email: "other@example.com", password: "password1") }

  describe "validations" do
    it "requires a title" do
      task = Task.new(user:, title: nil)
      expect(task).not_to be_valid
      expect(task.errors[:title]).to include("can't be blank")
    end

    it "allows a blank description" do
      expect(Task.new(user:, title: "Buy milk")).to be_valid
    end

    it "requires a user" do
      task = Task.new(title: "Orphan")
      expect(task).not_to be_valid
      expect(task.errors[:user]).to be_present
    end
  end

  describe ".ordered" do
    it "returns tasks by position" do
      first = Task.create!(user:, title: "First")
      second = Task.create!(user:, title: "Second")

      expect(Task.ordered).to eq([ first, second ])
    end
  end

  describe "position assignment" do
    it "assigns the next position per user on create" do
      first = Task.create!(user:, title: "First")
      second = Task.create!(user:, title: "Second")
      other_first = Task.create!(user: other, title: "Other first")

      expect(first.position).to eq(0)
      expect(second.position).to eq(1)
      expect(other_first.position).to eq(0)
    end
  end
end
