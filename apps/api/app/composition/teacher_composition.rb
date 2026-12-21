# frozen_string_literal: true

module TeacherComposition
  module_function

  def users
    AuthComposition.users
  end

  def list_users
    Teacher::ListUsers.new(users:)
  end

  def show_user
    Teacher::ShowUser.new(users:)
  end

  def list_user_exercises
    Teacher::ListUserExercises.new(users:, list_exercises: WorkoutComposition.list_exercises)
  end

  def list_user_habits
    Teacher::ListUserHabits.new(users:, list_habits: HabitComposition.list_habits)
  end

  def create_user_routine
    Teacher::CreateUserRoutine.new(users:, create_routine: WorkoutComposition.create_routine)
  end

  def list_user_routines
    Teacher::ListUserRoutines.new(users:, list_routines: WorkoutComposition.list_routines)
  end

  def show_user_routine
    Teacher::ShowUserRoutine.new(users:, show_routine: WorkoutComposition.show_routine)
  end

  def destroy_user_routine
    Teacher::DestroyUserRoutine.new(users:, destroy_routine: WorkoutComposition.destroy_routine)
  end

  def access_links
    Auth::ActiveRecordAccessLinkRepository.new
  end

  def create_access_link
    Teacher::CreateAccessLink.new(
      users:,
      access_links:,
      web_origin: ENV.fetch("WEB_ORIGIN", "http://localhost:5173")
    )
  end

  def redeem_access_link
    Auth::RedeemAccessLink.new(users:, access_links:, sessions: AuthComposition.sessions)
  end
end
