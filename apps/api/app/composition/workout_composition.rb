# frozen_string_literal: true

module WorkoutComposition
  module_function

  def repository
    Workouts::ActiveRecordWorkoutRepository.new
  end

  def list_exercises = Workouts::ListExercises.new(repository:)
  def show_exercise = Workouts::ShowExercise.new(repository:)
  def create_exercise = Workouts::CreateExercise.new(repository:)
  def update_exercise = Workouts::UpdateExercise.new(repository:)
  def destroy_exercise = Workouts::DestroyExercise.new(repository:)

  def list_routines = Workouts::ListRoutines.new(repository:)
  def show_routine = Workouts::ShowRoutine.new(repository:)
  def create_routine = Workouts::CreateRoutine.new(repository:)
  def update_routine = Workouts::UpdateRoutine.new(repository:)
  def update_routine_cover
    Workouts::UpdateRoutineCover.new(repository:, store: Workouts::RoutineCoverStore.new)
  end
  def destroy_routine = Workouts::DestroyRoutine.new(repository:)

  def habit_port
    Workouts::ActiveRecordHabitCheckInAdapter.new
  end

  def list_sessions = Workouts::ListSessions.new(repository:)
  def show_session = Workouts::ShowSession.new(repository:)
  def start_session = Workouts::StartSession.new(repository:)
  def complete_session = Workouts::CompleteSession.new(repository:, habit_port:)
  def cancel_session = Workouts::CancelSession.new(repository:, habit_port:)
  def update_session_set = Workouts::UpdateSessionSet.new(repository:)

  def list_rest_days = Workouts::ListRestDays.new(repository:)
  def set_rest_day = Workouts::SetRestDay.new(repository:)
  def show_routine_next_load = Workouts::ShowRoutineNextLoad.new(repository:)
end
