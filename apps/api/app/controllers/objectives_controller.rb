class ObjectivesController < ApplicationController
  before_action :require_verified_email!

  rescue_from Objectives::ValidationError,
              Nutrition::ValidationError,
              Workouts::ValidationError,
              Habits::ValidationError,
              Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from Objectives::AlreadyCompleted do |error|
    render json: { error: error.message }, status: :conflict
  end

  def initialize(
    show_objectives: ObjectiveComposition.show_objectives,
    save_draft: ObjectiveComposition.save_draft,
    apply_objectives: ObjectiveComposition.apply_objectives
  )
    @show_objectives = show_objectives
    @save_draft = save_draft
    @apply_objectives = apply_objectives
    super()
  end

  def show
    render json: @show_objectives.call(user_id: current_user.id)
  end

  def update
    render json: @save_draft.call(user_id: current_user.id, status: params[:status], answers: answers_param)
  end

  def apply
    @save_draft.call(user_id: current_user.id, answers: answers_param) if params.key?(:answers)
    render json: @apply_objectives.call(user_id: current_user.id, today: client_today)
  end

  private

  def answers_param
    params[:answers]&.to_unsafe_h
  end

  def client_today
    return Date.current if params[:today].blank?

    Date.iso8601(params[:today].to_s)
  rescue ArgumentError, Date::Error
    raise Objectives::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
