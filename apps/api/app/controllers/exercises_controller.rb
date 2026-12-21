class ExercisesController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_exercises: ::WorkoutComposition.list_exercises,
    show_exercise: ::WorkoutComposition.show_exercise,
    create_exercise: ::WorkoutComposition.create_exercise,
    update_exercise: ::WorkoutComposition.update_exercise,
    destroy_exercise: ::WorkoutComposition.destroy_exercise
  )
    @list_exercises = list_exercises
    @show_exercise = show_exercise
    @create_exercise = create_exercise
    @update_exercise = update_exercise
    @destroy_exercise = destroy_exercise
    super()
  end

  def show
    render json: @show_exercise.call(params[:id], user_id: current_user.id)
  end

  def index
    archived = ActiveModel::Type::Boolean.new.cast(params[:archived]) || false
    render json: @list_exercises.call(user_id: current_user.id, archived:)
  end

  def create
    exercise = @create_exercise.call(user_id: current_user.id, **exercise_attributes)
    render json: exercise, status: :created
  end

  def update
    render json: @update_exercise.call(params[:id], user_id: current_user.id, **exercise_attributes)
  end

  def destroy
    @destroy_exercise.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  private

  def exercise_attributes
    params.require(:exercise).permit(
      :name, :measure_kind, :activity_kind, :archived, :muscle_group, :description, :gif_url,
      :supports_distance, :home
    ).to_h.symbolize_keys
  end
end
