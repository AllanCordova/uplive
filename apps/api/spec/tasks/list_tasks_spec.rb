# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ListTasks do
  it "returns tasks from the repository" do
    tasks = [
      Tasks::TaskEntity.new(
        id: 1,
        title: "One",
        description: nil,
        position: 0,
        created_at: Time.utc(2026, 1, 1),
        updated_at: Time.utc(2026, 1, 1)
      )
    ]
    repository = instance_double(Tasks::ActiveRecordTaskRepository, list: tasks)

    expect(described_class.new(repository:).call).to eq(tasks)
  end
end
