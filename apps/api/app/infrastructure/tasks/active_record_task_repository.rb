# frozen_string_literal: true

module Tasks
  class ActiveRecordTaskRepository
    include TaskRepository

    def list
      Task.ordered.map { |record| to_entity(record) }
    end

    def find(id)
      to_entity(Task.find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def create(title:, description: nil)
      record = Task.new(title:, description:)
      save!(record)
    end

    def update(id, title:, description: nil)
      record = Task.find(id)
      record.assign_attributes(title:, description:)
      save!(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def delete(id)
      Task.find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def delete_all
      Task.delete_all
    end

    def reorder(ids)
      Task.transaction do
        ids.each_with_index do |id, index|
          Task.where(id: id).update_all(position: index)
        end
      end
      list
    end

    private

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
        created_at: record.created_at,
        updated_at: record.updated_at
      )
    end
  end
end
