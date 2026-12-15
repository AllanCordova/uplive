# frozen_string_literal: true

module Nutrition
  class DestroyBodyWeight
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, occurred_on:)
      date = occurred_on.is_a?(Date) ? occurred_on : Date.iso8601(occurred_on.to_s)
      @repository.delete_body_weight(user_id:, occurred_on: date)
    rescue ArgumentError, Date::Error
      raise ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
    end
  end
end
