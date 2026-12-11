class ApplicationController < ActionController::API
  include ActionController::Cookies
  include AuthenticatesRequests

  before_action :enforce_allowed_origin!

  rescue_from ActiveRecord::RecordNotFound do |error|
    render json: { error: error.message }, status: :not_found
  end
end
