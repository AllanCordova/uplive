# frozen_string_literal: true

module Performance
  SessionInput = Data.define(:occurred_on, :started_at, :completed_at, :exercises)
end
