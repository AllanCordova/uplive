# frozen_string_literal: true

module HabitComposition
  module_function

  def repository
    Habits::ActiveRecordHabitRepository.new
  end

  def list_habits
    Habits::ListHabits.new(repository:)
  end

  def show_habit
    Habits::ShowHabit.new(repository:)
  end

  def create_habit
    Habits::CreateHabit.new(repository:)
  end

  def update_habit
    Habits::UpdateHabit.new(repository:)
  end

  def destroy_habit
    Habits::DestroyHabit.new(repository:)
  end

  def reorder_habits
    Habits::ReorderHabits.new(repository:)
  end

  def set_check_in
    Habits::SetCheckIn.new(repository:)
  end

  def list_check_ins
    Habits::ListCheckIns.new(repository:)
  end

  def get_habit_stats
    Habits::GetHabitStats.new(repository:)
  end

  def get_today_overview
    Habits::GetTodayOverview.new(repository:)
  end
end
