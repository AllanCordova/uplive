# frozen_string_literal: true

module Habits
  class ActiveRecordHabitRepository
    include HabitRepository

    def list(user_id:, archived: false, today: Date.current)
      scope = Habit.where(user_id:).ordered
      scope = archived ? scope.archived : scope.active
      habits = scope.to_a
      decorate_many(habits, today:)
    end

    def find(id, user_id:, today: Date.current)
      decorate(scoped(user_id).find(id), today:)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Habit with 'id'=#{id}"
    end

    def create(user_id:, title:, description: nil, color: "none", category: "general", schedule_days:, target_per_day: 1, today: Date.current)
      record = Habit.new(
        user_id:, title:, description:, color:, category:,
        schedule_days: Array(schedule_days).map(&:to_i).uniq.sort,
        target_per_day:
      )
      save!(record, today:)
    end

    def update(id, user_id:, today: Date.current, **attributes)
      record = scoped(user_id).find(id)
      attrs = attributes.slice(:title, :description, :color, :category, :archived, :target_per_day)
      if attributes.key?(:schedule_days)
        attrs[:schedule_days] = Array(attributes[:schedule_days]).map(&:to_i).uniq.sort
      end
      record.assign_attributes(attrs)
      save!(record, today:)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Habit with 'id'=#{id}"
    end

    def delete(id, user_id:)
      scoped(user_id).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Habit with 'id'=#{id}"
    end

    def reorder(ids, user_id:, today: Date.current)
      Habit.transaction do
        ids.each_with_index do |id, index|
          scoped(user_id).where(id:).update_all(position: index)
        end
      end
      list(user_id:, today:)
    end

    def set_check_in(habit_id:, user_id:, occurred_on:, count:, today: Date.current)
      habit = scoped(user_id).find(habit_id)
      raise ValidationError, [ "Cannot check in on a future date" ] if occurred_on > today
      raise ValidationError, [ "Count must be between 0 and #{habit.target_per_day}" ] if count.negative? || count > habit.target_per_day

      check_in = habit.habit_check_ins.find_or_initialize_by(occurred_on:)
      check_in.count = count
      raise ValidationError, check_in.errors.full_messages unless check_in.save

      to_check_in(check_in, habit.target_per_day)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Habit with 'id'=#{habit_id}"
    end

    def list_check_ins(habit_id:, user_id:, from:, to:)
      habit = scoped(user_id).find(habit_id)
      habit.habit_check_ins.where(occurred_on: from..to).order(:occurred_on).map do |row|
        to_check_in(row, habit.target_per_day)
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Habit with 'id'=#{habit_id}"
    end

    private

    def scoped(user_id)
      Habit.where(user_id:)
    end

    def save!(record, today:)
      raise ValidationError, record.errors.full_messages unless record.save

      decorate(record, today:)
    end

    def decorate_many(habits, today:)
      return [] if habits.empty?

      ids = habits.map(&:id)
      check_ins = HabitCheckIn.where(habit_id: ids, occurred_on: (today - 400)..today)
      by_habit = check_ins.group_by(&:habit_id)
      habits.map { |habit| decorate(habit, today:, rows: by_habit[habit.id] || []) }
    end

    def decorate(habit, today:, rows: nil)
      rows ||= habit.habit_check_ins.where(occurred_on: (today - 400)..today).to_a
      completed = rows.select { |row| row.count >= habit.target_per_day }.map(&:occurred_on)
      met = ->(day) { completed.include?(day) }
      today_row = rows.find { |row| row.occurred_on == today }

      HabitEntity.new(
        id: habit.id,
        title: habit.title,
        description: habit.description,
        color: habit.color,
        category: habit.category,
        schedule_days: habit.schedule_days,
        archived: habit.archived,
        position: habit.position,
        target_per_day: habit.target_per_day,
        current_streak: StreakCalculator.current_streak(
          schedule_days: habit.schedule_days, completed_dates: completed, today:, target_met_on: met
        ),
        best_streak: StreakCalculator.best_streak(
          schedule_days: habit.schedule_days, completed_dates: completed, today:, target_met_on: met
        ),
        today_count: today_row&.count || 0,
        created_at: habit.created_at,
        updated_at: habit.updated_at
      )
    end

    def to_check_in(row, target)
      CheckInEntity.new(
        id: row.id,
        habit_id: row.habit_id,
        occurred_on: row.occurred_on,
        count: row.count,
        completed: row.count >= target
      )
    end
  end
end
