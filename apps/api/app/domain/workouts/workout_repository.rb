# frozen_string_literal: true

module Workouts
  module WorkoutRepository
    def list_exercises(user_id:, archived: false) = raise NotImplementedError
    def find_exercise(id, user_id:) = raise NotImplementedError
    def create_exercise(user_id:, **attributes) = raise NotImplementedError
    def update_exercise(id, user_id:, **attributes) = raise NotImplementedError
    def delete_exercise(id, user_id:) = raise NotImplementedError

    def list_routines(user_id:, archived: false) = raise NotImplementedError
    def find_routine(id, user_id:) = raise NotImplementedError
    def create_routine(user_id:, name:, notes: nil, exercises:) = raise NotImplementedError
    def update_routine(id, user_id:, **attributes) = raise NotImplementedError
    def update_routine_cover(id, user_id:, cover_url:) = raise NotImplementedError
    def delete_routine(id, user_id:) = raise NotImplementedError

    def list_sessions(user_id:, status: nil) = raise NotImplementedError
    def find_session(id, user_id:) = raise NotImplementedError
    def start_session(user_id:, routine_id: nil, name: nil, occurred_on: nil) = raise NotImplementedError
    def complete_session(id, user_id:, update_routine: false) = raise NotImplementedError
    def cancel_session(id, user_id:) = raise NotImplementedError
    def mark_habit_incremented(id, user_id:, incremented:) = raise NotImplementedError
    def update_set(session_id:, set_id:, user_id:, **attributes) = raise NotImplementedError

    def list_rest_days(user_id:) = raise NotImplementedError
    def set_rest_day(user_id:, occurred_on:, rest:) = raise NotImplementedError
    def next_load(id, user_id:) = raise NotImplementedError
  end
end
