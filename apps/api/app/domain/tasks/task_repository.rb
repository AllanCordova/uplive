# frozen_string_literal: true

module Tasks
  # Persistence port for the Task aggregate.
  module TaskRepository
    def list
      raise NotImplementedError, "#{self.class}#list"
    end

    def find(id)
      raise NotImplementedError, "#{self.class}#find"
    end

    def create(title:, description: nil)
      raise NotImplementedError, "#{self.class}#create"
    end

    def update(id, title:, description: nil)
      raise NotImplementedError, "#{self.class}#update"
    end

    def delete(id)
      raise NotImplementedError, "#{self.class}#delete"
    end

    def delete_all
      raise NotImplementedError, "#{self.class}#delete_all"
    end

    def reorder(ids)
      raise NotImplementedError, "#{self.class}#reorder"
    end
  end
end
