# frozen_string_literal: true

module Habits
  module HabitRepository
    def list(user_id:, archived: false)
      raise NotImplementedError, "#{self.class}#list"
    end

    def find(id, user_id:)
      raise NotImplementedError, "#{self.class}#find"
    end

    def create(user_id:, title:, description: nil, color: "none", category: "general", schedule_days:, target_per_day: 1)
      raise NotImplementedError, "#{self.class}#create"
    end

    def update(id, user_id:, **attributes)
      raise NotImplementedError, "#{self.class}#update"
    end

    def delete(id, user_id:)
      raise NotImplementedError, "#{self.class}#delete"
    end

    def reorder(ids, user_id:)
      raise NotImplementedError, "#{self.class}#reorder"
    end

    def set_check_in(habit_id:, user_id:, occurred_on:, count:, today: Date.current)
      raise NotImplementedError, "#{self.class}#set_check_in"
    end

    def list_check_ins(habit_id:, user_id:, from:, to:)
      raise NotImplementedError, "#{self.class}#list_check_ins"
    end
  end
end
