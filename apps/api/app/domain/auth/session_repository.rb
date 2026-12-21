# frozen_string_literal: true

module Auth
  module SessionRepository
    def create(user_id:)
      raise NotImplementedError, "#{self.class}#create"
    end

    def create_persistent(user_id:)
      raise NotImplementedError, "#{self.class}#create_persistent"
    end

    def find_user_by_raw_token(raw_token)
      raise NotImplementedError, "#{self.class}#find_user_by_raw_token"
    end

    def persistent?(raw_token)
      raise NotImplementedError, "#{self.class}#persistent?"
    end

    def delete_by_raw_token(raw_token)
      raise NotImplementedError, "#{self.class}#delete_by_raw_token"
    end

    def delete_all_for_user(user_id)
      raise NotImplementedError, "#{self.class}#delete_all_for_user"
    end
  end
end
