# frozen_string_literal: true

require "rails_helper"

RSpec.describe Performance::SportLevel do
  it "levels early hours faster and matches 18 hours at level 4" do
    expect(described_class.for_seconds(0)).to eq(0)
    expect(described_class.for_seconds(3600)).to eq(1)
    expect(described_class.for_seconds(15 * 3600)).to eq(3)
    expect(described_class.for_seconds(18 * 3600)).to eq(4)
    expect(described_class.for_seconds(25 * 3600)).to eq(5)
  end
end
