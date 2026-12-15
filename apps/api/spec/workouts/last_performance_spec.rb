# frozen_string_literal: true

require "rails_helper"

RSpec.describe Workouts::LastPerformance do
  SetDouble = Struct.new(:position, :weight, :reps, :duration_seconds, :distance_km, :intensity, :completed, keyword_init: true)

  describe ".previous_set_map" do
    it "indexes completed sets by position and skips incomplete sets" do
      sets = [
        SetDouble.new(position: 0, weight: 60.0, reps: 10, duration_seconds: nil, distance_km: nil, intensity: nil, completed: true),
        SetDouble.new(position: 1, weight: 65.0, reps: 8, duration_seconds: nil, distance_km: nil, intensity: nil, completed: true),
        SetDouble.new(position: 2, weight: 70.0, reps: nil, duration_seconds: nil, distance_km: nil, intensity: nil, completed: false)
      ]

      result = described_class.previous_set_map(sets)

      expect(result).to eq(
        0 => { weight: 60.0, reps: 10, duration_seconds: nil, distance_km: nil, intensity: nil },
        1 => { weight: 65.0, reps: 8, duration_seconds: nil, distance_km: nil, intensity: nil }
      )
    end
  end

  describe ".snapshot" do
    it "suggests a +2.5 kg increase when every completed set hits target_reps" do
      sets = [
        SetDouble.new(position: 0, weight: 50.0, reps: 10, duration_seconds: nil, distance_km: nil, intensity: nil, completed: true),
        SetDouble.new(position: 1, weight: 50.0, reps: 10, duration_seconds: nil, distance_km: nil, intensity: nil, completed: true)
      ]

      result = described_class.snapshot(sets, target_reps: 10)

      expect(result[:weight]).to eq(50.0)
      expect(result[:suggested_weight]).to eq(52.5)
      expect(result[:suggested_reps]).to eq(10)
    end

    it "preserves distance_km for completed cardio sets" do
      sets = [
        SetDouble.new(position: 0, weight: nil, reps: nil, duration_seconds: nil, distance_km: 5.5, intensity: 6, completed: true)
      ]

      expect(described_class.previous_set_map(sets)[0][:distance_km]).to eq(5.5)
      expect(described_class.snapshot(sets)[:distance_km]).to eq(5.5)
    end
  end
end
