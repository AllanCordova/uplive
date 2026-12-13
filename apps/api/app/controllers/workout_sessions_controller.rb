class WorkoutSessionsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Workouts::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_sessions: ::WorkoutComposition.list_sessions,
    show_session: ::WorkoutComposition.show_session,
    start_session: ::WorkoutComposition.start_session,
    complete_session: ::WorkoutComposition.complete_session,
    cancel_session: ::WorkoutComposition.cancel_session,
    update_session_set: ::WorkoutComposition.update_session_set
  )
    @list_sessions = list_sessions
    @show_session = show_session
    @start_session = start_session
    @complete_session = complete_session
    @cancel_session = cancel_session
    @update_session_set = update_session_set
    super()
  end

  def index
    render json: @list_sessions.call(user_id: current_user.id, status: params[:status])
  end

  def show
    render json: @show_session.call(params[:id], user_id: current_user.id)
  end

  def create
    attrs = params.permit(:routine_id, :name, :occurred_on).to_h.symbolize_keys
    attrs[:occurred_on] = Date.iso8601(attrs[:occurred_on]) if attrs[:occurred_on].present?
    session = @start_session.call(user_id: current_user.id, **attrs)
    render json: session, status: :created
  rescue ArgumentError, Date::Error
    render json: { errors: [ "Invalid occurred_on" ] }, status: :unprocessable_content
  end

  def complete
    update_routine = ActiveModel::Type::Boolean.new.cast(params[:update_routine]) || false
    render json: @complete_session.call(params[:id], user_id: current_user.id, update_routine:)
  end

  def destroy
    render json: @cancel_session.call(params[:id], user_id: current_user.id)
  end

  def update_set
    attrs = params.permit(:weight, :reps, :duration_seconds, :distance_km, :intensity).to_h.symbolize_keys
    render json: @update_session_set.call(
      session_id: params[:id], set_id: params[:set_id], user_id: current_user.id, **attrs
    )
  end
end
