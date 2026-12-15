class AccountsController < ApplicationController
  def initialize(delete_account: ::AuthComposition.delete_account)
    @delete_account = delete_account
    super()
  end

  def destroy
    user = require_authentication!
    @delete_account.call(user_id: user.id)
    clear_session_cookie
    head :no_content
  end
end
