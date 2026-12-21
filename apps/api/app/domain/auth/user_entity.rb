# frozen_string_literal: true

module Auth
  UserEntity = Data.define(:id, :name, :email, :email_verified, :role) do
    def teacher?
      role == "teacher"
    end

    def as_json(*)
      {
        id:,
        name:,
        email:,
        email_verified:,
        role:
      }
    end
  end
end
