class PerformanceStrengthController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(get_strength: ::PerformanceComposition.get_strength)
    @get_strength = get_strength
    super()
  end

  def show
    render json: @get_strength.call(user_id: current_user.id, through: parse_date(params[:today]) || Date.current)
  end

  private

  def parse_date(value)
    return nil if value.blank?

    Date.iso8601(value.to_s)
  rescue ArgumentError, Date::Error
    raise ::Performance::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
