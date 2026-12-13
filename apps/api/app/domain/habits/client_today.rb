# frozen_string_literal: true

module Habits
  class ClientToday
    def self.call(value)
      return Date.current if value.blank?

      day = Date.iso8601(value.to_s)
      raise ValidationError, [ "today must be within one day of the server date" ] if (day - Date.current).abs > 1

      day
    rescue ArgumentError, Date::Error
      raise ValidationError, [ "Invalid today" ]
    end
  end
end
