# frozen_string_literal: true

module Objectives
  module HabitPlan
    module_function

    def build(selections)
      Array(selections).filter_map { |raw| habit_for(raw.to_h.symbolize_keys) }
    end

    def habit_for(row)
      offer = HabitCatalog.find(row[:offer_id].to_s)
      return if offer.nil?

      {
        title: offer.title,
        description: description_for(offer, row),
        color: offer.color,
        category: offer.category,
        schedule_days: days_for(row, offer),
        target_per_day: offer.kind == "count" ? count_target(row, offer) : 1
      }
    end

    def days_for(row, offer)
      days = Array(row[:schedule_days]).map(&:to_i).select { |day| (0..6).cover?(day) }.uniq.sort
      days.empty? ? offer.default_days : days
    end

    def description_for(offer, row)
      parts = []
      parts << "#{liters_label(row[:liters])} L a day." if offer.id == "water" && row[:liters]
      parts << "About #{duration_phrase(minutes_for(row, offer))} a day." if offer.kind == "minutes"
      note = row[:note].to_s.strip
      parts << note if note.present?
      parts.join(" ").presence
    end

    def minutes_for(row, offer)
      minutes = row[:minutes].to_i
      minutes.positive? ? minutes.clamp(5, 480) : offer.default_minutes
    end

    def count_target(row, offer)
      return water_quarters(row[:liters]) if offer.id == "water" && row[:liters]

      value = row[:target_per_day].to_i
      value = offer.default_target unless value.positive?
      value.clamp(1, 50)
    end

    def water_quarters(liters)
      (liters.to_f / 0.25).round.clamp(1, 16)
    end

    def duration_phrase(total)
      hours = total / 60
      mins = total % 60
      return "#{mins} minutes" if hours.zero?
      return "#{hours} #{'hour'.pluralize(hours)}" if mins.zero?

      "#{hours} #{'hour'.pluralize(hours)} #{mins} minutes"
    end

    def liters_label(value)
      format("%g", (value.to_f * 4).round / 4.0)
    end
  end
end
