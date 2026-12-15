# frozen_string_literal: true

module Tasks
  # Normalized list filters and sort for the Task repository.
  class ListQuery
    attr_reader :status, :priority, :starred, :due, :due_before, :due_after, :sort

    def initialize(status: nil, priority: nil, starred: nil, due: nil, due_before: nil, due_after: nil, sort: "position")
      @status = status.presence
      @priority = priority.presence
      @starred = starred
      @due = due.presence
      @due_before = due_before
      @due_after = due_after
      @sort = sort.presence || "position"
      validate!
    end

    def self.from_params(params)
      starred = params[:starred]
      starred = ActiveModel::Type::Boolean.new.cast(starred) unless starred.nil?
      new(
        status: params[:status],
        priority: params[:priority],
        starred:,
        due: params[:due],
        due_before: params[:due_before],
        due_after: params[:due_after],
        sort: params[:sort]
      )
    end

    private

    def validate!
      raise ValidationError, [ "Invalid status" ] if status && !Task::STATUSES.include?(status)
      raise ValidationError, [ "Invalid priority" ] if priority && !Task::PRIORITIES.include?(priority)
      raise ValidationError, [ "Invalid due preset" ] if due && !Task::DUE_PRESETS.include?(due)
      raise ValidationError, [ "Invalid sort" ] unless Task::SORTS.include?(sort)
    end
  end
end
