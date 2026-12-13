class HabitCheckInsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Habits::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Habits::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    set_check_in: ::HabitComposition.set_check_in,
    list_check_ins: ::HabitComposition.list_check_ins
  )
    @set_check_in = set_check_in
    @list_check_ins = list_check_ins
    super()
  end

  def index
    from = Date.iso8601(params.require(:from))
    to = Date.iso8601(params.require(:to))
    render json: @list_check_ins.call(
      habit_id: params[:habit_id],
      user_id: current_user.id,
      from:,
      to:
    )
  rescue ArgumentError, Date::Error
    render json: { errors: [ "Invalid from/to date" ] }, status: :unprocessable_content
  end

  def update
    occurred_on = Date.iso8601(params[:id])
    count = Integer(params.require(:count))
    check_in = @set_check_in.call(
      habit_id: params[:habit_id],
      user_id: current_user.id,
      occurred_on:,
      count:,
      today: ::Habits::ClientToday.call(params[:today])
    )
    render json: check_in
  rescue ArgumentError, Date::Error, TypeError
    render json: { errors: [ "Invalid date or count" ] }, status: :unprocessable_content
  end
end
