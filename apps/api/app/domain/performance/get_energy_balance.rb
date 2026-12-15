# frozen_string_literal: true

module Performance
  class GetEnergyBalance
    MAX_SPAN_DAYS = 31

    def initialize(source:)
      @source = source
    end

    def call(user_id:, from:, to:, through: to)
      raise ValidationError, [ "Date range is inverted" ] if to < from
      if (to - from).to_i + 1 > MAX_SPAN_DAYS
        raise ValidationError, [ "Date range is longer than #{MAX_SPAN_DAYS} days" ]
      end

      facts = @source.load(user_id:, from:, to:)
      EnergyBalance.build(from:, to:, facts:, through:)
    end
  end
end
