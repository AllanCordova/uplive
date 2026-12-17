class AccountsController < ApplicationController
  def initialize(
    delete_account: ::AuthComposition.delete_account,
    update_account: ::AuthComposition.update_account
  )
    @delete_account = delete_account
    @update_account = update_account
    super()
  end

  def update
    user = require_verified_email!
    updated = @update_account.call(user_id: user.id, **account_params)
    render json: updated
  end

  def destroy
    user = require_authentication!
    @delete_account.call(user_id: user.id)
    clear_session_cookie
    head :no_content
  end

  private

  def account_params
    params.require(:account).permit(:name, :email).to_h.symbolize_keys
  end
end
