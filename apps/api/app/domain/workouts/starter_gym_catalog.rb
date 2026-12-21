# frozen_string_literal: true

module Workouts
  module StarterGymCatalog
    GIF = StarterCatalog::GIF_BASE

    ENTRIES = [
      {
        name: "Hip Thrust", measure_kind: "weight_reps", muscle_group: "legs",
        gif_url: "#{GIF}/barbell-hip-thrust.gif",
        description: "Sit on the floor with your upper back braced across a flat bench, feet planted hip-width apart, and a barbell centered over your hip creases. Drive through your heels to raise your hips until your torso and thighs form a horizontal line, then lower with control."
      },
      {
        name: "Leg Extension", measure_kind: "weight_reps", muscle_group: "legs",
        gif_url: "#{GIF}/leg-extension.gif",
        description: "Sit against the back pad with your knees level with the machine pivot and the roller just above your ankles. Extend both knees until your legs are nearly straight, then lower the roller slowly."
      },
      {
        name: "Bulgarian Split Squat", measure_kind: "weight_reps", muscle_group: "legs",
        gif_url: "#{GIF}/bulgarian-split-squat.gif",
        description: "Stand in front of a bench with one foot planted ahead and the top of your other foot resting on the bench. Bend your front knee and hip to bring your back knee toward the floor, then press through your front foot to stand."
      },
      {
        name: "Hip Abduction", measure_kind: "weight_reps", muscle_group: "legs",
        gif_url: "#{GIF}/machine-hip-abduction.gif",
        description: "Sit with your back against the pad and the pads against your outer thighs. Press your knees outward by squeezing your outer glutes, then control the pads slowly back together."
      },
      {
        name: "Cable Glute Kickback", measure_kind: "weight_reps", muscle_group: "legs",
        gif_url: "#{GIF}/cable-glute-kickback.gif",
        description: "Fasten the low cable cuff around one ankle and face the machine with a slight forward lean. Drive the cuffed leg behind you from the hip, then bring the foot back beneath your hip."
      }
    ].map { |entry| entry.merge(activity_kind: "strength", home: false, supports_distance: false) }.freeze
  end
end
