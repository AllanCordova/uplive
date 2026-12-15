# frozen_string_literal: true

module Performance
  SettingsEntity = Data.define(:sex, :age_years, :height_cm, :include_workout_calories_in_target) do
    def self.blank
      new(sex: nil, age_years: nil, height_cm: nil, include_workout_calories_in_target: false)
    end

    def self.from_record(record)
      new(
        sex: record.sex,
        age_years: record.age_years,
        height_cm: record.height_cm&.to_f,
        include_workout_calories_in_target: record.include_workout_calories_in_target
      )
    end

    def profile_complete?
      !sex.nil? && !age_years.nil? && !height_cm.nil?
    end

    def as_json(*)
      {
        sex:,
        age_years:,
        height_cm:,
        include_workout_calories_in_target:,
        profile_complete: profile_complete?
      }
    end
  end
end
