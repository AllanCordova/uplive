# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ListTasks do
  it "returns tasks from the repository for the given user" do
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
    repository = instance_double(Tasks::ActiveRecordTaskRepository)
    allow(repository).to receive(:list).with(user_id: 7).and_return(tasks)

    expect(described_class.new(repository:).call(user_id: 7)).to eq(tasks)
  end
end
