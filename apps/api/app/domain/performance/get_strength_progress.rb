# frozen_string_literal: true

module Performance
  class GetStrengthProgress
    def initialize(source:)
      @source = source
    end

    def call(user_id:, through:)
      StrengthProgress.build(facts: @source.load(user_id:, through:), through:)
    end
  end
end
