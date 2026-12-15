# frozen_string_literal: true

module Performance
  class GetPerformanceSettings
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.find(user_id:) || SettingsEntity.blank
    end
  end
end
