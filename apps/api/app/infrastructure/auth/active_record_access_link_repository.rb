# frozen_string_literal: true

module Auth
  class ActiveRecordAccessLinkRepository
    include AccessLinkRepository

    def replace_for_user(user_id:)
      raw = Token.generate
      link = AccessLink.find_or_initialize_by(user_id:)
      link.update!(token_digest: Token.digest(raw))
      raw
    end

    def find_user_id_by_raw_token(raw_token)
      return nil if raw_token.blank?

      AccessLink.find_by(token_digest: Token.digest(raw_token))&.user_id
    end
  end
end
