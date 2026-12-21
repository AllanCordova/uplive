# frozen_string_literal: true

module Auth
  module UserRepository
    def create(name:, email:, password:)
      raise NotImplementedError, "#{self.class}#create"
    end

    def find_by_id(id)
      raise NotImplementedError, "#{self.class}#find_by_id"
    end

    def list
      raise NotImplementedError, "#{self.class}#list"
    end

    def find_by_email(email)
      raise NotImplementedError, "#{self.class}#find_by_email"
    end

    def authenticate(email:, password:)
      raise NotImplementedError, "#{self.class}#authenticate"
    end

    def issue_email_verification!(user_id)
      raise NotImplementedError, "#{self.class}#issue_email_verification!"
    end

    def verify_email!(raw_token)
      raise NotImplementedError, "#{self.class}#verify_email!"
    end

    def issue_password_reset!(email)
      raise NotImplementedError, "#{self.class}#issue_password_reset!"
    end

    def reset_password!(raw_token:, password:)
      raise NotImplementedError, "#{self.class}#reset_password!"
    end

    def change_password!(user_id:, current_password:, password:)
      raise NotImplementedError, "#{self.class}#change_password!"
    end

    def update_account!(user_id:, name:, email:)
      raise NotImplementedError, "#{self.class}#update_account!"
    end

    def delete!(user_id)
      raise NotImplementedError, "#{self.class}#delete!"
    end
  end
end
