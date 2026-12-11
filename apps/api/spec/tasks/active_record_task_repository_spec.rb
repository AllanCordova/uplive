# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ActiveRecordTaskRepository do
  subject(:repository) { described_class.new }

  it "lists tasks by position" do
    first = Task.create!(title: "First")
    second = Task.create!(title: "Second")

    expect(repository.list.map(&:id)).to eq([ first.id, second.id ])
  end

  it "reorders tasks to match the given ids" do
    a = Task.create!(title: "A")
    b = Task.create!(title: "B")
    c = Task.create!(title: "C")

    expect(repository.reorder([ c.id, a.id, b.id ]).map(&:id)).to eq([ c.id, a.id, b.id ])
  end

  it "raises ValidationError when title is blank" do
    expect { repository.create(title: "") }.to raise_error(Tasks::ValidationError)
  end

  it "raises NotFoundError for a missing id" do
    expect { repository.find(0) }.to raise_error(Tasks::NotFoundError)
  end
end
