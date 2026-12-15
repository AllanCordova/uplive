class BodyWeightsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Nutrition::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Nutrition::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_body_weights: ::NutritionComposition.list_body_weights,
    upsert_body_weight: ::NutritionComposition.upsert_body_weight,
    destroy_body_weight: ::NutritionComposition.destroy_body_weight,
    get_adaptive_suggestion: ::NutritionComposition.get_adaptive_suggestion
  )
    @list_body_weights = list_body_weights
    @upsert_body_weight = upsert_body_weight
    @destroy_body_weight = destroy_body_weight
    @get_adaptive_suggestion = get_adaptive_suggestion
    super()
  end

  def index
    days = params[:days].present? ? params[:days].to_i : Nutrition::ListBodyWeights::DEFAULT_DAYS
    end_date = parse_date(params[:end_date]) || Date.current
    render json: @list_body_weights.call(user_id: current_user.id, days:, end_date:)
  end

  def update
    attrs = params.require(:body_weight).permit(:weight_kg, :notes).to_h.symbolize_keys
    entry = @upsert_body_weight.call(user_id: current_user.id, occurred_on: params[:date], **attrs)
    render json: entry
  end

  def destroy
    @destroy_body_weight.call(user_id: current_user.id, occurred_on: params[:date])
    head :no_content
  end

  def suggestion
    as_of_date = parse_date(params[:date]) || Date.current
    render json: @get_adaptive_suggestion.call(user_id: current_user.id, as_of_date:)
  end

  private

  def parse_date(value)
    return nil if value.blank?

    Date.iso8601(value.to_s)
  rescue ArgumentError, Date::Error
    raise ::Nutrition::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
