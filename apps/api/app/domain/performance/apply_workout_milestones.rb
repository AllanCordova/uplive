# frozen_string_literal: true

module Performance
  class ApplyWorkoutMilestones
    def self.call(entries:, milestones:, complete:)
      milestones.map { |milestone| apply(milestone, entries, complete) }
    end

    def self.apply(milestone, entries, complete)
      return milestone if milestone.status == "completed"

      hit = entries
        .select { |entry| entry.fetch(:name) == milestone.activity_name && meets?(milestone, entry) }
        .min_by { |entry| entry.fetch(:occurred_on) }
      return milestone unless hit

      complete.call(milestone.id, hit.fetch(:occurred_on))
    end
    private_class_method :apply

    def self.meets?(milestone, entry)
      return false if milestone.distance_km.nil? && milestone.duration_seconds.nil?

      distance_ok = milestone.distance_km.nil? || entry.fetch(:distance_km).to_f >= milestone.distance_km.to_f
      duration_ok = milestone.duration_seconds.nil? || entry.fetch(:duration_seconds).to_i >= milestone.duration_seconds.to_i
      distance_ok && duration_ok
    end
    private_class_method :meets?
  end
end
