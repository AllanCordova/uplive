Rails.application.config.middleware.use Rack::Attack

class Rack::Attack
  throttle("auth/sign_in", limit: 10, period: 1.minute) do |request|
    request.ip if request.path == "/sign_in" && request.post?
  end

  throttle("auth/sign_up", limit: 5, period: 1.minute) do |request|
    request.ip if request.path == "/sign_up" && request.post?
  end

  throttle("auth/password_reset", limit: 5, period: 1.minute) do |request|
    request.ip if request.path == "/password_reset" && request.post?
  end

  throttle("auth/email_verification_resend", limit: 5, period: 1.minute) do |request|
    request.ip if request.path == "/email_verification/resend" && request.post?
  end

  throttle("auth/password_change", limit: 10, period: 1.minute) do |request|
    request.ip if request.path == "/password" && request.patch?
  end
end
