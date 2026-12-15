# frozen_string_literal: true

module Tasks
  class ActiveRecordTaskRepository
    include TaskRepository

    def list(user_id:, query: ListQuery.new)
      relation = apply_filters(scoped(user_id), query)
      apply_sort(relation, query.sort).map { |record| to_entity(record) }
    end

    def find(id, user_id:)
      to_entity(scoped(user_id).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def create(user_id:, title:, description: nil, status: "pending", due_at: nil, priority: "none", starred: false, color: "none")
      record = Task.new(user_id:, title:, description:, status:, due_at:, priority:, starred:, color:)
      save!(record)
    end

    def update(id, user_id:, title:, description: nil, status:, due_at:, priority:, starred:, color:)
      record = scoped(user_id).find(id)
      record.assign_attributes(title:, description:, status:, due_at:, priority:, starred:, color:)
      save!(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def delete(id, user_id:)
      scoped(user_id).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def delete_all(user_id:)
      scoped(user_id).delete_all
    end

    def reorder(ids, user_id:)
      Task.transaction do
        ids.each_with_index do |id, index|
          scoped(user_id).where(id:).update_all(position: index)
        end
      end
      list(user_id:)
    end

    private

    def scoped(user_id)
      Task.where(user_id:)
    end

    def apply_filters(relation, query)
      relation = relation.where(status: query.status) if query.status
      relation = relation.where(priority: query.priority) if query.priority
      relation = relation.where(starred: query.starred) unless query.starred.nil?
      relation = relation.where(due_at: ..query.due_before) if query.due_before
      relation = relation.where(due_at: query.due_after..) if query.due_after
      apply_due_preset(relation, query.due)
    end

    def apply_due_preset(relation, due)
      return relation unless due

      now = Time.current
      case due
      when "today"
        relation.where(due_at: now.beginning_of_day..now.end_of_day)
      when "overdue"
        relation.where(status: "pending").where(due_at: ...now)
      else
        relation
      end
    end

    def apply_sort(relation, sort)
      case sort
      when "due_at"
        relation.order(Arel.sql("due_at ASC NULLS LAST"), :id)
      when "priority"
        relation.order(Task::PRIORITY_ORDER, :position, :id)
      when "created_at"
        relation.order(created_at: :desc, id: :desc)
      else
        relation.ordered
      end
    end

    def save!(record)
      raise ValidationError, record.errors.full_messages unless record.save

      to_entity(record)
    end

    def to_entity(record)
      TaskEntity.new(
        id: record.id,
        title: record.title,
        description: record.description,
        position: record.position,
        status: record.status,
        completed_at: record.completed_at,
        due_at: record.due_at,
        priority: record.priority,
        starred: record.starred,
        color: record.color,
        created_at: record.created_at,
        updated_at: record.updated_at
      )
    end
  end
end
