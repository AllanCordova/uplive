# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ActiveRecordTaskRepository do
  subject(:repository) { described_class.new }

  let(:user) { User.create!(name: "Ada", email: "ada@example.com", password: "password1") }
  let(:other) { User.create!(name: "Other", email: "other@example.com", password: "password1") }

  it "lists only the user's tasks by position" do
    first = Task.create!(user:, title: "First")
    second = Task.create!(user:, title: "Second")
    Task.create!(user: other, title: "Hidden")

    expect(repository.list(user_id: user.id).map(&:id)).to eq([ first.id, second.id ])
  end

  it "filters by status and starred" do
    pending = Task.create!(user:, title: "Pending")
    Task.create!(user:, title: "Done", status: "completed")
    starred = Task.create!(user:, title: "Star", starred: true)

    listed = repository.list(user_id: user.id, query: Tasks::ListQuery.new(status: "pending", starred: true))
    expect(listed.map(&:id)).to eq([ starred.id ])
    expect(listed.map(&:id)).not_to include(pending.id)
  end

  it "filters overdue pending tasks" do
    overdue = Task.create!(user:, title: "Late", due_at: 1.day.ago)
    Task.create!(user:, title: "Later", due_at: 1.day.from_now)
    Task.create!(user:, title: "Done late", status: "completed", due_at: 1.day.ago)

    expect(repository.list(user_id: user.id, query: Tasks::ListQuery.new(due: "overdue")).map(&:id)).to eq([ overdue.id ])
  end

  it "sorts by priority" do
    low = Task.create!(user:, title: "Low", priority: "low")
    high = Task.create!(user:, title: "High", priority: "high")
    medium = Task.create!(user:, title: "Med", priority: "medium")

    expect(
      repository.list(user_id: user.id, query: Tasks::ListQuery.new(sort: "priority")).map(&:id)
    ).to eq([ high.id, medium.id, low.id ])
  end

  it "reorders only the user's tasks" do
    a = Task.create!(user:, title: "A")
    b = Task.create!(user:, title: "B")
    c = Task.create!(user:, title: "C")

    expect(repository.reorder([ c.id, a.id, b.id ], user_id: user.id).map(&:id)).to eq([ c.id, a.id, b.id ])
  end

  it "sets completed_at when completing a task" do
    task = repository.create(user_id: user.id, title: "Do it")
    updated = repository.update(
      task.id,
      user_id: user.id,
      title: "Do it",
      description: nil,
      status: "completed",
      due_at: nil,
      priority: "none",
      starred: false,
      color: "none"
    )

    expect(updated.status).to eq("completed")
    expect(updated.completed_at).to be_present
  end

  it "raises ValidationError when title is blank" do
    expect { repository.create(user_id: user.id, title: "") }.to raise_error(Tasks::ValidationError)
  end

  it "raises NotFoundError for another user's task" do
    foreign = Task.create!(user: other, title: "Private")

    expect { repository.find(foreign.id, user_id: user.id) }.to raise_error(Tasks::NotFoundError)
  end
end
