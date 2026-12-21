# frozen_string_literal: true

module Objectives
  module ObjectiveRepository
    def find_or_create(user_id)
      raise NotImplementedError, "#{self.class}#find_or_create"
    end

    def find!(user_id)
      raise NotImplementedError, "#{self.class}#find!"
    end

    def save(user_id:, status:, answers:)
      raise NotImplementedError, "#{self.class}#save"
    end
  end
end
