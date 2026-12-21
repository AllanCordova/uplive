# frozen_string_literal: true

module Performance
  class RenameSeason
    def initialize(seasons:, picture:)
      @seasons = seasons
      @picture = picture
    end

    def call(user_id:, id:, name:, today:)
      cleaned = name.to_s.strip
      raise ::Performance::ValidationError, [ "Name can't be blank" ] if cleaned.empty?
      raise ::Performance::ValidationError, [ "Name is too long" ] if cleaned.length > 40

      season = @seasons.rename(user_id:, id:, name: cleaned)
      @picture.render(user_id:, season:, today:)
    end
  end
end
