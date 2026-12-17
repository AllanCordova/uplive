# frozen_string_literal: true

module Performance
  SeasonSnapshot = Data.define(:id, :name, :started_on, :length_days, :status, :closed_on) do
    def ends_on
      started_on + length_days - 1
    end
  end
end
