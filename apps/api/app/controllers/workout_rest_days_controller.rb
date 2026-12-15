class WorkoutRestDaysController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Workouts::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    list_rest_days: ::WorkoutComposition.list_rest_days,
    set_rest_day: ::WorkoutComposition.set_rest_day
  )
    @list_rest_days = list_rest_days
    @set_rest_day = set_rest_day
    super()
  end

  def index
    render json: @list_rest_days.call(user_id: current_user.id)
  end

  def update
    rest = ActiveModel::Type::Boolean.new.cast(params.require(:rest))
    render json: @set_rest_day.call(user_id: current_user.id, occurred_on: params[:id], rest:)
  rescue ActionController::ParameterMissing
    render json: { errors: [ "rest is required" ] }, status: :unprocessable_content
  end
end
