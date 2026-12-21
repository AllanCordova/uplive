# frozen_string_literal: true

module Auth
  class ActiveRecordSessionRepository
    include SessionRepository

    SESSION_TTL = 14.days
    PERSISTENT_TTL = 100.years

    def create(user_id:)
      persist_session(user_id:, ttl: SESSION_TTL)
    end

    def create_persistent(user_id:)
      persist_session(user_id:, ttl: PERSISTENT_TTL)
    end

    def find_user_by_raw_token(raw_token)
      return nil if raw_token.blank?

      session = Session.active.includes(:user).find_by(token_digest: Token.digest(raw_token))
      return nil unless session

      user = session.user
      UserEntity.new(
        id: user.id,
        name: user.name,
        email: user.email,
        email_verified: user.email_verified?,
        role: user.role
      )
    end

    def persistent?(raw_token)
      return false if raw_token.blank?

      session = Session.active.find_by(token_digest: Token.digest(raw_token))
      session.present? && session.expires_at > SESSION_TTL.from_now
    end

    def delete_by_raw_token(raw_token)
      return if raw_token.blank?

      Session.where(token_digest: Token.digest(raw_token)).delete_all
    end

    def delete_all_for_user(user_id)
      Session.where(user_id:).delete_all
    end

    private

    def persist_session(user_id:, ttl:)
      raw = Token.generate
      Session.create!(
        user_id:,
        token_digest: Token.digest(raw),
        expires_at: ttl.from_now
      )
      { raw_token: raw }
    end
  end
end
