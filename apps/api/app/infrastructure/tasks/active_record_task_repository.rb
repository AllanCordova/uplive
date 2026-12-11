# frozen_string_literal: true

module Tasks
  class ActiveRecordTaskRepository
    include TaskRepository

    def list(user_id:)
      scoped(user_id).ordered.map { |record| to_entity(record) }
    end

    def find(id, user_id:)
      to_entity(scoped(user_id).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Task with 'id'=#{id}"
    end

    def create(user_id:, title:, description: nil)
      record = Task.new(user_id:, title:, description:)
      save!(record)
    end

    def update(id, user_id:, title:, description: nil)
      record = scoped(user_id).find(id)
      record.assign_attributes(title:, description:)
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
