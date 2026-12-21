# frozen_string_literal: true

module Performance
  module PerformanceSettingsRepository
    def find(user_id:) = raise(NotImplementedError)
    def save(user_id:, attributes:) = raise(NotImplementedError)
  end
end
