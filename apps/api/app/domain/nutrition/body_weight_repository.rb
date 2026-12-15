# frozen_string_literal: true

module Nutrition
  # Repository port for user-owned body weight logs.
  module BodyWeightRepository
    def list_body_weights(user_id:, start_date: nil, end_date: nil) = raise(NotImplementedError)
    def upsert_body_weight(user_id:, occurred_on:, weight_kg:, notes: nil) = raise(NotImplementedError)
    def delete_body_weight(user_id:, occurred_on:) = raise(NotImplementedError)
  end
end
