# frozen_string_literal: true

module Performance
  class CloseSeason
    def initialize(seasons:, source:, picture:)
      @seasons = seasons
      @source = source
      @picture = picture
    end

    def call(user_id:, id:, today:)
      season = @seasons.ensure_active(user_id:, today:)
      raise ::Performance::ValidationError, [ "Season is not active" ] if season.id != id

      facts = @source.load(user_id:, from: season.started_on, through: today)
      report = ::Performance::LifeAttributes.report(::Performance::LifeAttributes.build(facts))
      opened = @seasons.close(user_id:, id:, closed_on: today, report:)
      @picture.render(user_id:, season: opened, today:)
    end
  end
end
