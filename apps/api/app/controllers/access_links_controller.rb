class AccessLinksController < ApplicationController
  def initialize(redeem_access_link: ::TeacherComposition.redeem_access_link)
    @redeem_access_link = redeem_access_link
    super()
  end

  def redeem
    result = @redeem_access_link.call(raw_token: params.require(:token))
    set_persistent_session_cookie(result.raw_token)
    render json: result.user
  end
end
