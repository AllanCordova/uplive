# frozen_string_literal: true

module Workouts
  RestDayEntity = Data.define(:occurred_on) do
    def as_json(*)
      { occurred_on: }
    end
  end
end
