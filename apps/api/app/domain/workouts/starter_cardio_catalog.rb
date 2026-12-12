# frozen_string_literal: true

module Workouts
  module StarterCardioCatalog
    ENTRIES = [
      { name: "Walking", description: "Walk at a steady pace. Keep your posture tall and let intensity rise with speed or incline." },
      { name: "Running", description: "Run with a relaxed stride and even breathing. Use pace or effort to set intensity." },
      { name: "Cycling", description: "Ride outdoors or on a bike. Cadence and resistance set the effort." },
      { name: "Swimming", description: "Swim continuous laps or timed sets. Stroke rate and rest keep intensity in check." },
      { name: "Jump Rope", description: "Skip with light landings and a steady rhythm. Speed changes intensity." },
      { name: "Hiking", description: "Walk a trail with natural terrain. Hills and pack weight raise intensity." },
      { name: "Elliptical", description: "Move on the elliptical with a tall posture. Resistance and stride rate set effort." },
      { name: "Stationary Bike", description: "Pedal on a stationary bike. Resistance and cadence set intensity." },
      { name: "Rowing Machine", description: "Drive with the legs, then hinge and pull. Stroke rate sets intensity." },
      { name: "Stair Climbing", description: "Climb stairs or a stair machine. Pace and step height set intensity." }
    ].map do |entry|
      entry.merge(activity_kind: "cardio", measure_kind: "intensity_duration", muscle_group: "other")
    end.freeze
  end
end
