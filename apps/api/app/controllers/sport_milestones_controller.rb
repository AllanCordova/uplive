class SportMilestonesController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    create_milestone: ::PerformanceComposition.create_sport_milestone,
    complete_milestone: ::PerformanceComposition.complete_sport_milestone,
    destroy_milestone: ::PerformanceComposition.destroy_sport_milestone
  )
    @create_milestone = create_milestone
    @complete_milestone = complete_milestone
    @destroy_milestone = destroy_milestone
    super()
  end

  def create
    render json: @create_milestone.call(user_id: current_user.id, **milestone_params), status: :created
  end

  def update
    render json: @complete_milestone.call(
      user_id: current_user.id,
      id: params[:id],
      completed_on: parse_date(params[:completed_on]) || Date.current
    )
  end

  def destroy
    @destroy_milestone.call(user_id: current_user.id, id: params[:id])
    head :no_content
  end

  private

  def milestone_params
    params.require(:milestone).permit(:activity_name, :title, :distance_km, :duration_seconds)
      .to_h.symbolize_keys
  end

  def parse_date(value)
    return nil if value.blank?

    Date.iso8601(value.to_s)
  rescue ArgumentError, Date::Error
    raise ::Performance::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
