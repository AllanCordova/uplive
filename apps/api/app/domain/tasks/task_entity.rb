# frozen_string_literal: true

module Tasks
  TaskEntity = Data.define(
    :id,
    :title,
    :description,
    :position,
    :status,
    :completed_at,
    :due_at,
    :priority,
    :starred,
    :color,
    :created_at,
    :updated_at
  ) do
    def as_json(*)
      to_h
    end
  end
end
