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

  it "reorders only the user's tasks" do
    a = Task.create!(user:, title: "A")
    b = Task.create!(user:, title: "B")
    c = Task.create!(user:, title: "C")

    expect(repository.reorder([ c.id, a.id, b.id ], user_id: user.id).map(&:id)).to eq([ c.id, a.id, b.id ])
  end

  it "raises ValidationError when title is blank" do
    expect { repository.create(user_id: user.id, title: "") }.to raise_error(Tasks::ValidationError)
  end

  it "raises NotFoundError for a missing id" do
    expect { repository.find(0, user_id: user.id) }.to raise_error(Tasks::NotFoundError)
  end

  it "raises NotFoundError for another user's task" do
    foreign = Task.create!(user: other, title: "Private")

    expect { repository.find(foreign.id, user_id: user.id) }.to raise_error(Tasks::NotFoundError)
  end
end
