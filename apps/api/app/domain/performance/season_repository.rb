# frozen_string_literal: true

module Performance
  module SeasonRepository
    def ensure_active(user_id:, today:) = raise(NotImplementedError)
    def past_seasons(user_id:) = raise(NotImplementedError)
    def rename(user_id:, id:, name:) = raise(NotImplementedError)
    def close(user_id:, id:, closed_on:, report:) = raise(NotImplementedError)
    def vitality_habit_ids(user_id:) = raise(NotImplementedError)
    def replace_vitality_habits(user_id:, habit_ids:) = raise(NotImplementedError)
  end
end
