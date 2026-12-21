class PerformanceEnergyController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(get_energy_balance: ::PerformanceComposition.get_energy_balance)
    @get_energy_balance = get_energy_balance
    super()
  end

  def show
    to = parse_date(params[:to]) || Date.current
    from = parse_date(params[:from]) || (to - 6)
    through = parse_date(params[:today]) || to
    render json: @get_energy_balance.call(user_id: current_user.id, from:, to:, through:)
  end

  private

  def parse_date(value)
    return nil if value.blank?

    Date.iso8601(value.to_s)
  rescue ArgumentError, Date::Error
    raise ::Performance::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
