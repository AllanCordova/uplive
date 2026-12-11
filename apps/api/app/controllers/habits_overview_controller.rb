class HabitsOverviewController < ApplicationController
  before_action :require_verified_email!

  def initialize(get_today_overview: ::HabitComposition.get_today_overview)
    @get_today_overview = get_today_overview
    super()
  end

  def show
    render json: @get_today_overview.call(user_id: current_user.id)
  end
end
