class PerformanceSettingsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    get_settings: ::PerformanceComposition.get_settings,
    update_settings: ::PerformanceComposition.update_settings
  )
    @get_settings = get_settings
    @update_settings = update_settings
    super()
  end

  def show
    render json: @get_settings.call(user_id: current_user.id)
  end

  def update
    render json: @update_settings.call(user_id: current_user.id, **setting_attributes)
  end

  private

  def setting_attributes
    raw = params.require(:settings).permit(
      :sex, :age_years, :height_cm, :include_workout_calories_in_target
    ).to_h.symbolize_keys
    raw[:sex] = raw[:sex].presence if raw.key?(:sex)
    raw[:age_years] = raw[:age_years].presence&.to_i if raw.key?(:age_years)
    raw[:height_cm] = raw[:height_cm].presence&.to_f if raw.key?(:height_cm)
    if raw.key?(:include_workout_calories_in_target)
      raw[:include_workout_calories_in_target] =
        ActiveModel::Type::Boolean.new.cast(raw[:include_workout_calories_in_target])
    end
    raw
  end
end
