# frozen_string_literal: true

module Performance
  # Compendium-inspired MET bands: low (intensity 1–3), mid (4–7), high (8–10).
  # Estimates only. Unknown activities use the kind default.
  module MetTable
    STRENGTH = 3.5
    DEFAULT_CARDIO = [ 3.5, 5.5, 8.0 ].freeze
    DEFAULT_SPORT = [ 4.0, 6.0, 8.0 ].freeze

    ACTIVITIES = {
      "Walking" => [ 2.8, 3.5, 5.0 ],
      "Running" => [ 7.0, 9.8, 12.8 ],
      "Cycling" => [ 4.0, 6.8, 10.0 ],
      "Swimming" => [ 5.8, 8.0, 10.0 ],
      "Jump Rope" => [ 8.8, 11.8, 12.3 ],
      "Hiking" => [ 4.5, 6.0, 7.8 ],
      "Elliptical" => [ 5.0, 6.0, 8.0 ],
      "Stationary Bike" => [ 3.5, 6.8, 10.5 ],
      "Rowing Machine" => [ 4.8, 7.0, 12.0 ],
      "Stair Climbing" => [ 4.0, 6.5, 9.0 ],
      "Soccer" => [ 7.0, 8.0, 10.0 ],
      "Basketball" => [ 6.0, 8.0, 9.3 ],
      "Tennis" => [ 5.0, 7.3, 8.0 ],
      "Volleyball" => [ 3.0, 4.0, 6.0 ],
      "Badminton" => [ 4.5, 5.5, 7.0 ],
      "Table Tennis" => [ 3.0, 4.0, 5.0 ],
      "Cricket" => [ 3.5, 4.8, 6.0 ],
      "Baseball" => [ 4.0, 5.0, 6.0 ],
      "Golf" => [ 3.5, 4.3, 5.5 ],
      "Rugby" => [ 6.3, 8.3, 10.0 ]
    }.freeze

    def self.met(name:, activity_kind:, intensity:)
      bands = ACTIVITIES[name] || (activity_kind == "sport" ? DEFAULT_SPORT : DEFAULT_CARDIO)
      bands[band_index(intensity)]
    end

    def self.band_index(intensity)
      return 1 if intensity.nil?
      return 0 if intensity <= 3
      return 2 if intensity >= 8

      1
    end
  end
end
