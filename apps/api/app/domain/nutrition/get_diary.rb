# frozen_string_literal: true

module Nutrition
  class GetDiary
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:, date:)
      goal = @repository.find_or_create_goal(user_id:)
      entries = @repository.list_entries(user_id:, date:)
      DailyDiaryEntity.new(
        date:,
        goal:,
        totals: MacroScaling.sum_entries(entries),
        entries:
      )
    end
  end
end
