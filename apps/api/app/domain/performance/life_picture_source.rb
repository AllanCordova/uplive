# frozen_string_literal: true

module Performance
  module LifePictureSource
    def load(user_id:, from:, through:) = raise(NotImplementedError)
  end
end
