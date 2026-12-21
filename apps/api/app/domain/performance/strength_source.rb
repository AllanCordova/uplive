# frozen_string_literal: true

module Performance
  module StrengthSource
    def load(user_id:, through:, from: nil) = raise(NotImplementedError)
  end
end
