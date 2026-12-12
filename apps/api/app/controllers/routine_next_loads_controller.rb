class RoutineNextLoadsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(show_routine_next_load: ::WorkoutComposition.show_routine_next_load)
    @show_routine_next_load = show_routine_next_load
    super()
  end

  def show
    render json: @show_routine_next_load.call(params[:routine_id], user_id: current_user.id)
  end
end
