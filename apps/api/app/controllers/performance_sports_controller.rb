class PerformanceSportsController < ApplicationController
  before_action :require_verified_email!

  def initialize(get_sport_practice: ::PerformanceComposition.get_sport_practice)
    @get_sport_practice = get_sport_practice
    super()
  end

  def show
    render json: @get_sport_practice.call(user_id: current_user.id)
  end
end
