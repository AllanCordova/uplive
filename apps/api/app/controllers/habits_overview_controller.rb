class HabitsOverviewController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Habits::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(get_today_overview: ::HabitComposition.get_today_overview)
    @get_today_overview = get_today_overview
    super()
  end

  def show
    render json: @get_today_overview.call(
      user_id: current_user.id,
      today: ::Habits::ClientToday.call(params[:today])
    )
  end
end
