# frozen_string_literal: true

module Auth
  UserEntity = Data.define(:id, :name, :email, :email_verified) do
    def as_json(*)
      {
        id:,
        name:,
        email:,
        email_verified:
      }
    end
  end
end
