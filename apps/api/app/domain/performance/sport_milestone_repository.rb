# frozen_string_literal: true

module Performance
  module SportMilestoneRepository
    def list(user_id) = raise(NotImplementedError)
    def create(user_id:, activity_name:, title:, distance_km:, duration_seconds:) = raise(NotImplementedError)
    def complete(user_id:, id:, completed_on:) = raise(NotImplementedError)
    def destroy(user_id:, id:) = raise(NotImplementedError)
  end
end
