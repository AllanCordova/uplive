# frozen_string_literal: true

module Performance
  class SetVitalityHabits
    def initialize(seasons:, picture:)
      @seasons = seasons
      @picture = picture
    end

    def call(user_id:, habit_ids:, today:)
      @seasons.replace_vitality_habits(user_id:, habit_ids:)
      @picture.call(user_id:, today:)
    end
  end
end
