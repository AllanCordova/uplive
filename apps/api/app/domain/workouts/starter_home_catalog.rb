# frozen_string_literal: true

module Workouts
  module StarterHomeCatalog
    GIF = StarterCatalog::GIF_BASE

    def self.home(name, measure_kind, muscle_group, slug, description)
      {
        name:, measure_kind:, muscle_group:, description:,
        gif_url: slug && "#{GIF}/#{slug}.gif",
        activity_kind: "strength", home: true, supports_distance: false
      }
    end

    ENTRIES = [
      home("Bodyweight Squat", "reps_only", "legs", "bodyweight-squat",
           "Stand with feet shoulder-width apart. Sit between your feet with heels down, then drive back to standing."),
      home("Step-Up", "reps_only", "legs", "step-up",
           "Face a sturdy box, place one whole foot on top, and stand onto the box. Lower slowly and switch legs."),
      home("Wall Sit", "duration", "legs", "wall-sit",
           "Slide down a wall until your thighs approach horizontal. Hold with knees over ankles, then stand back up."),
      home("Glute Bridge", "reps_only", "legs", "glute-bridge",
           "Lie on your back with knees bent. Drive through your heels to lift your hips, squeeze your glutes, then lower."),
      home("Single-Leg Glute Bridge", "reps_only", "legs", "single-leg-glute-bridge",
           "Lie on your back with one foot planted and the other leg extended. Lift your hips through the planted heel, then switch sides."),
      home("Single-Leg Romanian Deadlift", "reps_only", "legs", "bodyweight-single-leg-deadlift",
           "Stand on one leg and hinge at the hips as the free leg reaches back. Return upright by squeezing the standing glute."),
      home("Sliding Leg Curl", "reps_only", "legs", "sliding-leg-curl",
           "Lie on your back with heels on sliders and hips lifted. Slide the heels out, then pull them back under your knees."),
      home("Side-Lying Leg Raise", "reps_only", "legs", "side-lying-hip-abduction",
           "Lie on your side with hips stacked. Lift the top leg without rolling the pelvis, then lower with control."),
      home("Donkey Kick", "reps_only", "legs", "donkey-kick",
           "Start on hands and knees. Drive one heel upward with the knee bent, squeeze the glute, then lower and switch sides."),
      home("Push-Up", "reps_only", "chest", "push-up",
           "Hold a high plank with hands slightly wider than shoulders. Lower your chest toward the floor, then press back up."),
      home("Incline Push-Up", "reps_only", "chest", "incline-push-up",
           "Place your hands on a sturdy bench and step back into a plank. Lower your chest toward the bench, then press away."),
      home("Superman Pull", "reps_only", "back", "superman",
           "Lie face down with arms and legs extended. Lift your chest, arms, and legs together, then lower with control."),
      home("Inverted Row", "reps_only", "back", "inverted-row",
           "Lie beneath a waist-high bar and hold it overhand. Pull your chest toward the bar, then lower to full arm extension."),
      home("Pike Push-Up", "reps_only", "shoulders", "pike-push-up",
           "Lift your hips into a pike. Lower the top of your head toward the floor, then press back to the high pike."),
      home("Reverse Snow Angel", "reps_only", "shoulders", nil,
           "Lie face down with arms out to the sides. Sweep the arms overhead and back in a wide arc while keeping them off the floor."),
      home("Chair Dip", "reps_only", "arms", "bench-dip",
           "Sit on the edge of a sturdy chair with hands beside your hips. Lower until the upper arms approach parallel, then press up."),
      home("Crunch", "reps_only", "core", "crunch",
           "Lie on your back with knees bent. Curl your ribs toward your pelvis until the shoulder blades lift, then lower."),
      home("Dead Bug", "reps_only", "core", "dead-bug",
           "Lie on your back with arms up and knees bent. Reach the opposite arm and leg away, then return and switch sides.")
    ].freeze
  end
end
