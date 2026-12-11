# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ReorderTasks do
  it "asks the repository to reorder by id list for the user" do
    ordered = [
      Tasks::TaskEntity.new(
        id: 2,
        title: "B",
        description: nil,
        position: 0,
        status: "pending",
        completed_at: nil,
        due_at: nil,
        priority: "none",
        starred: false,
        color: "none",
        created_at: Time.utc(2026, 1, 1),
        updated_at: Time.utc(2026, 1, 1)
      )
    ]
    repository = instance_double(Tasks::ActiveRecordTaskRepository)
    allow(repository).to receive(:reorder).with([ 2, 1 ], user_id: 7).and_return(ordered)

    expect(described_class.new(repository:).call([ 2, 1 ], user_id: 7)).to eq(ordered)
  end
end
