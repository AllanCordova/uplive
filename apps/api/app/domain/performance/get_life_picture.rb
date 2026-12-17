# frozen_string_literal: true

module Performance
  class GetLifePicture
    def initialize(seasons:, source:)
      @seasons = seasons
      @source = source
    end

    def call(user_id:, today:)
      season = @seasons.ensure_active(user_id:, today:)
      render(user_id:, season:, today:)
    end

    def render(user_id:, season:, today:)
      facts = @source.load(user_id:, from: season.started_on, through: today)
      ::Performance::LifePicture.assemble(
        season:, today:, attributes: ::Performance::LifeAttributes.build(facts),
        habit_ids: @seasons.vitality_habit_ids(user_id:), past_seasons: @seasons.past_seasons(user_id:)
      )
    end
  end
end
