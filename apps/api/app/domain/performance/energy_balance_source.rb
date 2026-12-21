# frozen_string_literal: true

module Performance
  module EnergyBalanceSource
    def load(user_id:, from:, to:) = raise(NotImplementedError)
  end
end
