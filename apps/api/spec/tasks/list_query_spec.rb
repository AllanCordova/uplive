# frozen_string_literal: true

require "rails_helper"

RSpec.describe Tasks::ListQuery do
  it "rejects an invalid sort" do
    expect { described_class.new(sort: "color") }.to raise_error(Tasks::ValidationError)
  end

  it "casts starred from params" do
    query = described_class.from_params(ActionController::Parameters.new(starred: "true"))
    expect(query.starred).to be(true)
  end
end
