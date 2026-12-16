# frozen_string_literal: true

module Performance
  module SportLevel
    module_function

    def for_seconds(seconds)
      hours = seconds.to_f / 3600
      return 0 if hours <= 0

      Math.sqrt(hours).floor
    end
  end
end
