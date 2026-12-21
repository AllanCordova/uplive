# frozen_string_literal: true

module Auth
  class ActiveRecordUserRepository
    include UserRepository

    VERIFICATION_TTL = 24.hours
    RESET_TTL = 2.hours

    def create(name:, email:, password:)
      record = User.new(name:, email:, password:)
      raise ValidationError, record.errors.full_messages unless record.save

      to_entity(record)
    rescue ActiveRecord::RecordNotUnique
      raise ValidationError, "Email has already been taken"
    end

    def find_by_id(id)
      record = User.find_by(id:)
      record && to_entity(record)
    end

    def list
      User.order(:name, :id).map { |record| to_entity(record) }
    end

    def find_by_email(email)
      record = User.find_by(email: email.to_s.strip.downcase)
      record && to_entity(record)
    end

    def authenticate(email:, password:)
      record = User.find_by(email: email.to_s.strip.downcase)
      return nil unless record&.authenticate(password)

      to_entity(record)
    end

    def issue_email_verification!(user_id)
      record = User.find(user_id)
      raw = Token.generate
      record.update!(
        email_verification_digest: Token.digest(raw),
        email_verification_sent_at: Time.current
      )
      raw
    end

    def verify_email!(raw_token)
      digest = Token.digest(raw_token)
      record = User.find_by(email_verification_digest: digest)
      return nil unless record
      return nil if record.email_verification_sent_at.blank?
      return nil if record.email_verification_sent_at < VERIFICATION_TTL.ago

      record.update!(
        email_verified_at: Time.current,
        email_verification_digest: nil,
        email_verification_sent_at: nil
      )
      to_entity(record)
    end


    def issue_password_reset!(email)
      record = User.find_by(email: email.to_s.strip.downcase)
      return nil unless record

      raw = Token.generate
      record.update!(
        password_reset_digest: Token.digest(raw),
        password_reset_sent_at: Time.current
      )
      { email: record.email, name: record.name, raw_token: raw }
    end

    def reset_password!(raw_token:, password:)
      digest = Token.digest(raw_token)
      record = User.find_by(password_reset_digest: digest)
      return nil unless record
      return nil if record.password_reset_sent_at.blank?
      return nil if record.password_reset_sent_at < RESET_TTL.ago

      record.password = password
      raise ValidationError, record.errors.full_messages unless record.save

      record.update!(password_reset_digest: nil, password_reset_sent_at: nil)
      to_entity(record)
    end

    def update_account!(user_id:, name:, email:)
      record = User.find(user_id)
      record.name = name
      record.email = email
      record.email_verified_at = nil if record.email_changed?
      raise ValidationError, record.errors.full_messages unless record.save

      to_entity(record)
    rescue ActiveRecord::RecordNotUnique
      raise ValidationError, "Email has already been taken"
    end

    def change_password!(user_id:, current_password:, password:)
      record = User.find(user_id)
      raise ValidationError, "Current password is incorrect" unless record.authenticate(current_password)

      record.password = password
      raise ValidationError, record.errors.full_messages unless record.save

      to_entity(record)
    end

    def delete!(user_id)
      User.find(user_id).destroy!
      nil
    end

    private


    def to_entity(record)
      UserEntity.new(
        id: record.id,
        name: record.name,
        email: record.email,
        email_verified: record.email_verified?,
        role: record.role
      )
    end
  end
end
