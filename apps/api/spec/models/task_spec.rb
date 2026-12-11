# frozen_string_literal: true

require "rails_helper"

RSpec.describe Task, type: :model do
  describe "validations" do
    it "requires a title" do
      task = Task.new(title: nil)
      expect(task).not_to be_valid
      expect(task.errors[:title]).to include("can't be blank")
    end

    it "allows a blank description" do
      expect(Task.new(title: "Buy milk")).to be_valid
    end
  end

  describe ".ordered" do
    it "returns tasks by position" do
      first = Task.create!(title: "First")
      second = Task.create!(title: "Second")

      expect(Task.ordered).to eq([ first, second ])
    end
  end

  describe "position assignment" do
    it "assigns the next position on create" do
      first = Task.create!(title: "First")
      second = Task.create!(title: "Second")

      expect(first.position).to eq(0)
      expect(second.position).to eq(1)
    end
  end
end
