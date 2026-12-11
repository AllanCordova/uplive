# frozen_string_literal: true

module Tasks
  TaskEntity = Data.define(:id, :title, :description, :position, :created_at, :updated_at) do
    def as_json(*)
      to_h
    end
  end
end
