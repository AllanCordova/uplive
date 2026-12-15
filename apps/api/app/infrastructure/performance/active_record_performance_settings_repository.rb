# frozen_string_literal: true

module Performance
  class ActiveRecordPerformanceSettingsRepository
    include PerformanceSettingsRepository

    def find(user_id:)
      record = PerformanceSetting.find_by(user_id:)
      record && SettingsEntity.from_record(record)
    end

    def save(user_id:, attributes:)
      record = PerformanceSetting.find_or_initialize_by(user_id:)
      record.assign_attributes(normalize(attributes))
      raise ValidationError, record.errors.full_messages unless record.save

      SettingsEntity.from_record(record)
    end

    private

    def normalize(attributes)
      attributes.to_h.each_with_object({}) do |(key, value), clean|
        clean[key] = key == :sex ? value.presence : value
      end
    end
  end
end
