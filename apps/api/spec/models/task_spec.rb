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

  describe ".reorder!" do
    it "updates positions to match the given id order" do
      a = Task.create!(title: "A")
      b = Task.create!(title: "B")
      c = Task.create!(title: "C")

      Task.reorder!([ c.id, a.id, b.id ])

      expect(Task.ordered.pluck(:id)).to eq([ c.id, a.id, b.id ])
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
