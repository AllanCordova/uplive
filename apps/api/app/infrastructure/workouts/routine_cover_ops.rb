# frozen_string_literal: true

module Workouts
  module RoutineCoverOps
    def update_routine_cover(id, user_id:, cover_url:)
      routine = routine_scope(user_id).find(id)
      routine.update!(cover_url:)
      to_routine(routine.reload)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{id}"
    end
  end
end
