# frozen_string_literal: true

module Workouts
  # Starter library facts from Open Exercises Dataset (CC BY 4.0).
  module StarterCatalog
    GIF_BASE = "https://laurentwu.github.io/open-exercises-dataset/media"
    CREDIT = "Open Exercises Dataset by Laurent Wu, licensed under CC BY 4.0."

    ENTRIES = [
      {
        name: "Bench Press", measure_kind: "weight_reps",
        muscle_group: "chest", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-bench-press.gif",
        description: "Lie on the bench with your feet planted and take a full overhand grip just outside shoulder width. Set your shoulder blades against the bench, brace your trunk and unrack the bar over your shoulders. Lower the bar smoothly to your mid-to-lower chest with your elbows angled roughly 45 degrees from your torso."
      },
      {
        name: "Incline Dumbbell Press", measure_kind: "weight_reps",
        muscle_group: "chest", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/dumbbell-incline-bench-press.gif",
        description: "Set an adjustable bench to a moderate incline, lie back, and plant both feet flat on the floor. Hold a dumbbell beside each side of your upper chest with palms forward and forearms vertical. Press both dumbbells upward until your arms straighten above your shoulders."
      },
      {
        name: "Overhead Press", measure_kind: "weight_reps",
        muscle_group: "shoulders", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-overhead-press.gif",
        description: "Stand with feet shoulder-width apart, rest a barbell across your front shoulders, and grip it just outside shoulder width with vertical forearms. Squeeze your glutes, brace your abs tightly, and tuck your chin slightly back to clear the bar path. Press the bar straight overhead until your elbows lock out and the bar balances directly over your midfoot."
      },
      {
        name: "Lat Pulldown", measure_kind: "weight_reps",
        muscle_group: "back", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/lat-pulldown.gif",
        description: "Adjust the thigh pad, grasp the bar overhand just outside shoulder width and sit with your thighs secured beneath the pad. Sit tall with a slight natural lean back and start with your arms fully extended overhead. Pull the bar smoothly down toward your upper chest by driving your elbows downward and squeezing your lats and shoulder blades together."
      },
      {
        name: "Barbell Row", measure_kind: "weight_reps",
        muscle_group: "back", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-bent-over-row.gif",
        description: "Stand with feet hip-width apart, grasp a barbell just outside shoulder width with an overhand grip, and hinge forward at the hips with soft knees. Brace your core with a flat spine so the bar hangs straight down beneath your shoulders. Drive your elbows smoothly behind you to pull the bar toward your lower ribs while squeezing your shoulder blades together."
      },
      {
        name: "Pull-Up", measure_kind: "reps_only",
        muscle_group: "back", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/pull-up.gif",
        description: "Grip a pull-up bar slightly wider than shoulder-width with your palms facing away from you and hang with straight arms. Engage your lats by drawing your shoulder blades slightly down and brace your core with your legs steady beneath you. Pull your chest smoothly upward toward the bar by driving your elbows down and back until your chin clears the bar."
      },
      {
        name: "Squat", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-back-squat.gif",
        description: "Set a barbell securely across your upper traps, step back with feet shoulder-width apart, and turn your toes slightly out. Take a deep breath into your belly, brace your core tightly, and keep your chest tall. Bend your hips and knees together and descend as far as you can with your feet planted and your trunk steady."
      },
      {
        name: "Romanian Deadlift", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-romanian-deadlift.gif",
        description: "Stand tall with feet hip-width apart, holding a barbell overhand against your thighs with a slight bend in your knees. Brace your trunk and draw the bar gently against your thighs with straight arms. Push your hips straight back as you slide the bar down close to your legs until you feel a firm hamstring stretch."
      },
      {
        name: "Leg Press", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/leg-press.gif",
        description: "Sit against the backrest and place both feet near the middle of the footplate, about shoulder-width apart. Press the sled slightly upward to release the safety catches while keeping your knees softly unlocked. Bend your hips and knees to lower the sled, stopping before your pelvis rolls off the pad."
      },
      {
        name: "Walking Lunge", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/walking-lunge.gif",
        description: "Stand tall with your feet hip-width apart and your hands placed on your hips or clasped lightly in front of your chest. Step forward and bend both knees until your back knee approaches the floor and your front foot stays planted. Drive firmly through your front foot to stand upright and immediately step your trailing leg forward into the next lunge."
      },
      {
        name: "Leg Curl", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/lying-leg-curl.gif",
        description: "Lie face down with your knees aligned with the machine pivot and the roller against your lower calves, just above your heels. Take the handles and keep your hips against the pad. Flex your knees smoothly to curl the roller up toward your glutes, squeezing your hamstrings firmly at the top."
      },
      {
        name: "Calf Raise", measure_kind: "weight_reps",
        muscle_group: "legs", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/barbell-standing-calf-raise.gif",
        description: "Stand with the bar across your upper back and feet about hip-width apart. Push the balls of both feet into the floor to lift your heels. Lower your heels slowly to the floor."
      },
      {
        name: "Dumbbell Curl", measure_kind: "weight_reps",
        muscle_group: "arms", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/dumbbell-curl.gif",
        description: "Stand with your feet hip-width apart and hold a dumbbell at each side with your palms forward. Bend both elbows to lift the dumbbells toward the fronts of your shoulders. Extend your elbows slowly until your hands return to your thighs."
      },
      {
        name: "Triceps Pushdown", measure_kind: "weight_reps",
        muscle_group: "arms", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/cable-triceps-pushdown.gif",
        description: "Face a high cable bar and grasp it overhand with your elbows bent beside your ribs. Straighten both elbows to bring the bar down in front of your thighs. Let the bar rise until your forearms return near horizontal."
      },
      {
        name: "Plank", measure_kind: "duration",
        muscle_group: "core", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/plank.gif",
        description: "Lie face down on the floor, place your forearms flat on the ground with your elbows directly under your shoulders, and tuck your toes under. Lift your body off the floor so you balance on your forearms and toes in a straight line from head to heels. Brace your abs firmly, squeeze your glutes, and gently pull your elbows toward your toes without moving them to create full-body tension."
      },
      {
        name: "Cable Crunch", measure_kind: "weight_reps",
        muscle_group: "core", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/cable-kneeling-crunch.gif",
        description: "Attach a rope to a high pulley and kneel facing the machine a short distance back. Hold the rope ends beside your temples and hinge slightly at the hips to create tension. Exhale and curl your ribs down toward your pelvis, rounding your upper and middle back."
      },
      {
        name: "Face Pull", measure_kind: "weight_reps",
        muscle_group: "shoulders", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/cable-face-pull.gif",
        description: "Attach a rope to a cable set near eye level and grip one end in each hand with thumbs pointing back. Step back into a staggered or athletic stance until the cable is taut with your arms extended forward. Pull the rope toward your face while driving your elbows wide and rotating your hands beside your ears."
      },
      {
        name: "Lateral Raise", measure_kind: "weight_reps",
        muscle_group: "shoulders", gif_url: "https://laurentwu.github.io/open-exercises-dataset/media/dumbbell-lateral-raise.gif",
        description: "Stand with a dumbbell beside each thigh and your elbows slightly bent. Raise the dumbbells out to the sides and slightly forward until your upper arms approach horizontal. Lower them along the same path."
      }
    ].freeze

    module_function

    def entries
      strength = ENTRIES.map { |entry| entry.merge(activity_kind: "strength", home: false) }
      cardio = StarterCardioCatalog::ENTRIES.map { |entry| entry.merge(home: false) }
      sports = StarterSportCatalog::ENTRIES.map { |entry| entry.merge(home: false) }
      strength + StarterGymCatalog::ENTRIES + StarterHomeCatalog::ENTRIES + cardio + sports
    end

    def by_name
      entries.index_by { |entry| entry[:name] }
    end

    ALIASES = {
      "Barbell Curl" => "barbell-curl",
      "Cable Lateral Raise" => "cable-lateral-raise",
      "Dip" => "triceps-dip",
      "Dumbbell Shoulder Press" => "dumbbell-shoulder-press",
      "Hammer Curl" => "dumbbell-hammer-curl",
      "Incline Press UX" => "dumbbell-incline-bench-press",
      "Leg Extension" => "leg-extension",
      "Overhead Triceps Extension" => "dumbbell-overhead-triceps-extension",
      "Seated Cable Row" => "cable-seated-row",
      "Seated Calf Raise" => "seated-calf-raise",
      "Skull Crusher" => "barbell-lying-triceps-extension",
      "Wrist Curl" => "dumbbell-wrist-curl"
    }.freeze

    def gif_for(name)
      key = name.to_s.strip
      by_name.dig(key, :gif_url) || gif_url_for(ALIASES[key])
    end

    def gif_url_for(slug)
      return if slug.blank?

      "#{GIF_BASE}/#{slug}.gif"
    end
  end
end
