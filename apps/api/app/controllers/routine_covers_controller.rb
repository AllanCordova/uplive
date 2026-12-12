class RoutineCoversController < ApplicationController
  before_action :require_verified_email!, only: :create

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    update_routine_cover: ::WorkoutComposition.update_routine_cover,
    store: ::Workouts::RoutineCoverStore.new
  )
    @update_routine_cover = update_routine_cover
    @store = store
    super()
  end

  def create
    upload = params[:cover]
    raise ::Workouts::ValidationError, [ "Cover file is required" ] if upload.blank?

    routine = @update_routine_cover.call(
      params[:id],
      user_id: current_user.id,
      upload:,
      base_url: request.base_url
    )
    render json: routine
  end

  def show
    path = @store.path_for(params[:filename])
    return head :not_found unless path

    send_file path, disposition: "inline"
  end
end
