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

  def initialize(create_user_routine: ::TeacherComposition.create_user_routine)
    @create_user_routine = create_user_routine
    super()
  end

  def create
    routine = @create_user_routine.call(user_id: params[:user_id], **routine_attributes)
    render json: routine, status: :created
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
