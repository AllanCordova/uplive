# frozen_string_literal: true

module Workouts
  module StarterCardioCatalog
    GIF = StarterCatalog::GIF_BASE

    ENTRIES = [
      { name: "Walking", gif_url: "#{GIF}/walking.gif", description: "Walk at a steady pace. Keep your posture tall and let intensity rise with speed or incline." },
      { name: "Running", gif_url: "#{GIF}/running.gif", description: "Run with a relaxed stride and even breathing. Use pace or effort to set intensity." },
      { name: "Cycling", gif_url: "#{GIF}/stationary-bike.gif", description: "Ride outdoors or on a bike. Cadence and resistance set the effort." },
      { name: "Swimming", gif_url: "#{GIF}/swimming.gif", description: "Swim continuous laps or timed sets. Stroke rate and rest keep intensity in check." },
      { name: "Jump Rope", gif_url: "#{GIF}/jump-rope.gif", description: "Skip with light landings and a steady rhythm. Speed changes intensity." },
      { name: "Hiking", gif_url: "#{GIF}/walking.gif", description: "Walk a trail with natural terrain. Hills and pack weight raise intensity." },
      { name: "Elliptical", gif_url: "#{GIF}/elliptical.gif", description: "Move on the elliptical with a tall posture. Resistance and stride rate set effort." },
      { name: "Stationary Bike", gif_url: "#{GIF}/stationary-bike.gif", description: "Pedal on a stationary bike. Resistance and cadence set intensity." },
      { name: "Rowing Machine", gif_url: "#{GIF}/rowing-machine.gif", description: "Drive with the legs, then hinge and pull. Stroke rate sets intensity." },
      { name: "Stair Climbing", gif_url: "#{GIF}/stair-climbing.gif", description: "Climb stairs or a stair machine. Pace and step height set intensity." }
    ].map do |entry|
      entry.merge(
        activity_kind: "cardio",
        measure_kind: "intensity_duration",
        muscle_group: "other",
        supports_distance: entry[:name] != "Jump Rope"
      )
    end.freeze
  end
end
