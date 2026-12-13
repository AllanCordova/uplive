class RoutinesController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_routines: ::WorkoutComposition.list_routines,
    show_routine: ::WorkoutComposition.show_routine,
    create_routine: ::WorkoutComposition.create_routine,
    update_routine: ::WorkoutComposition.update_routine,
    destroy_routine: ::WorkoutComposition.destroy_routine
  )
    @list_routines = list_routines
    @show_routine = show_routine
    @create_routine = create_routine
    @update_routine = update_routine
    @destroy_routine = destroy_routine
    super()
  end

  def index
    archived = ActiveModel::Type::Boolean.new.cast(params[:archived]) || false
    render json: @list_routines.call(user_id: current_user.id, archived:)
  end

  def show
    render json: @show_routine.call(params[:id], user_id: current_user.id)
  end

  def create
    routine = @create_routine.call(user_id: current_user.id, **routine_attributes)
    render json: routine, status: :created
  end

  def update
    render json: @update_routine.call(params[:id], user_id: current_user.id, **routine_attributes)
  end

  def destroy
    @destroy_routine.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  private

  def routine_attributes
    params.require(:routine).permit(
      :name, :notes, :archived, :repeats, :habit_id,
      schedule_days: [],
      exercises: [
        :exercise_id, :target_sets, :target_reps, :target_weight,
        :target_duration_seconds, :target_distance_km, :target_intensity
      ]
    ).to_h.symbolize_keys
  end
end
