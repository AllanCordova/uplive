class HabitStatsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Habits::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Habits::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(get_habit_stats: ::HabitComposition.get_habit_stats)
    @get_habit_stats = get_habit_stats
    super()
  end

  def show
    month = parse_month(params[:month])
    render json: @get_habit_stats.call(
      habit_id: params[:habit_id],
      user_id: current_user.id,
      month:,
      today: ::Habits::ClientToday.call(params[:today])
    )
  end

  private

  def parse_month(value)
    raw = value.presence || Date.current.strftime("%Y-%m")
    Date.strptime(raw, "%Y-%m")
  rescue ArgumentError, TypeError
    raise ::Habits::ValidationError, [ "Invalid month (use YYYY-MM)" ]
  end
end
