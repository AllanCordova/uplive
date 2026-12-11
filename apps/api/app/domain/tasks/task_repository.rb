# frozen_string_literal: true

module Tasks
  # Persistence port for the Task aggregate. Every operation is scoped to a user.
  module TaskRepository
    def list(user_id:)
      raise NotImplementedError, "#{self.class}#list"
    end

    def find(id, user_id:)
      raise NotImplementedError, "#{self.class}#find"
    end

    def create(user_id:, title:, description: nil)
      raise NotImplementedError, "#{self.class}#create"
    end

    def update(id, user_id:, title:, description: nil)
      raise NotImplementedError, "#{self.class}#update"
    end

    def delete(id, user_id:)
      raise NotImplementedError, "#{self.class}#delete"
    end

    def delete_all(user_id:)
      raise NotImplementedError, "#{self.class}#delete_all"
    end

    def reorder(ids, user_id:)
      raise NotImplementedError, "#{self.class}#reorder"
    end
  end
end
