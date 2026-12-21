# frozen_string_literal: true

module Objectives
  class ApplyHabitPlan
    def initialize(list_habits:, create_habit:)
      @list_habits = list_habits
      @create_habit = create_habit
    end

    def call(user_id:, today:, selections:)
      existing = @list_habits.call(user_id:, today:).map { |habit| habit.title.to_s.strip.downcase }
      HabitPlan.build(selections).filter_map do |attrs|
        next if existing.include?(attrs[:title].downcase)

        habit = @create_habit.call(user_id:, today:, **attrs)
        existing << habit.title.downcase
        habit.title
      end
    end
  end
end
