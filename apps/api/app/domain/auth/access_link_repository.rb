# frozen_string_literal: true

module Auth
  module AccessLinkRepository
    def replace_for_user(user_id:)
      raise NotImplementedError, "#{self.class}#replace_for_user"
    end

    def find_user_id_by_raw_token(raw_token)
      raise NotImplementedError, "#{self.class}#find_user_id_by_raw_token"
    end
  end
end
