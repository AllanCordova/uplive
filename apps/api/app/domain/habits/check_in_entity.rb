# frozen_string_literal: true

module Habits
  CheckInEntity = Data.define(:id, :habit_id, :occurred_on, :count, :completed) do
    def as_json(*)
      {
        id:,
        habit_id:,
        occurred_on: occurred_on.iso8601,
        count:,
        completed:
      }
    end
  end
end
