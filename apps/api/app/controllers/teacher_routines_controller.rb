class TeacherRoutinesController < ApplicationController
  before_action :require_teacher!

  rescue_from ::Teacher::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    create_user_routine: ::TeacherComposition.create_user_routine,
    list_user_routines: ::TeacherComposition.list_user_routines,
    show_user_routine: ::TeacherComposition.show_user_routine,
    destroy_user_routine: ::TeacherComposition.destroy_user_routine
  )
    @create_user_routine = create_user_routine
    @list_user_routines = list_user_routines
    @show_user_routine = show_user_routine
    @destroy_user_routine = destroy_user_routine
    super()
  end

  def index
    render json: @list_user_routines.call(params[:user_id])
  end

  def show
    render json: @show_user_routine.call(user_id: params[:user_id], routine_id: params[:id])
  end

  def create
    routine = @create_user_routine.call(user_id: params[:user_id], **routine_attributes)
    render json: routine, status: :created
  end

  def destroy
    @destroy_user_routine.call(user_id: params[:user_id], routine_id: params[:id])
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
