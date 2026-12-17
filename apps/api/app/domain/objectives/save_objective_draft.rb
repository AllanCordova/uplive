# frozen_string_literal: true

module Objectives
  class SaveObjectiveDraft
    OPEN = %w[pending dismissed].freeze

    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, answers: nil, status: nil)
      profile = @repository.find_or_create(user_id)
      raise AlreadyCompleted if profile.status == "completed"

      next_status = status.presence || profile.status
      raise ValidationError, [ "Status must be pending or dismissed" ] unless OPEN.include?(next_status)

      @repository.save(
        user_id:,
        status: next_status,
        answers: answers.nil? ? profile.answers : answers
      )
    end
  end
end
