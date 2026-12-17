# frozen_string_literal: true

module Objectives
  module HabitCatalog
    Offer = Data.define(:id, :title, :category, :color, :kind, :default_days, :default_target, :default_minutes)

    EVERY_DAY = [ 0, 1, 2, 3, 4, 5, 6 ].freeze
    WEEKDAYS = [ 1, 2, 3, 4, 5 ].freeze
    MWF = [ 1, 3, 5 ].freeze

    OFFERS = [
      Offer.new(id: "water", title: "Drink water, keep healthy", category: "health", color: "green", kind: "count", default_days: EVERY_DAY, default_target: 8, default_minutes: nil),
      Offer.new(id: "workout", title: "Work out", category: "fitness", color: "red", kind: "check", default_days: MWF, default_target: 1, default_minutes: nil),
      Offer.new(id: "walk", title: "Take a walk", category: "fitness", color: "yellow", kind: "minutes", default_days: EVERY_DAY, default_target: 1, default_minutes: 20),
      Offer.new(id: "study", title: "It's time to study.", category: "learning", color: "blue", kind: "minutes", default_days: WEEKDAYS, default_target: 1, default_minutes: 25),
      Offer.new(id: "language", title: "Practice a language", category: "learning", color: "yellow", kind: "minutes", default_days: WEEKDAYS, default_target: 1, default_minutes: 15),
      Offer.new(id: "read", title: "Read a book", category: "learning", color: "orange", kind: "minutes", default_days: EVERY_DAY, default_target: 1, default_minutes: 20),
      Offer.new(id: "sleep", title: "Sleep on time", category: "health", color: "blue", kind: "check", default_days: EVERY_DAY, default_target: 1, default_minutes: nil),
      Offer.new(id: "meditate", title: "Meditate", category: "mind", color: "purple", kind: "minutes", default_days: EVERY_DAY, default_target: 1, default_minutes: 10),
      Offer.new(id: "stretch", title: "Stretch", category: "fitness", color: "green", kind: "minutes", default_days: EVERY_DAY, default_target: 1, default_minutes: 10),
      Offer.new(id: "cook", title: "Cook at home", category: "home", color: "orange", kind: "check", default_days: EVERY_DAY, default_target: 1, default_minutes: nil),
      Offer.new(id: "meal", title: "Eat a healthy meal", category: "health", color: "green", kind: "check", default_days: EVERY_DAY, default_target: 1, default_minutes: nil),
      Offer.new(id: "phone", title: "No phone before bed", category: "health", color: "gray", kind: "check", default_days: EVERY_DAY, default_target: 1, default_minutes: nil),
      Offer.new(id: "journal", title: "Journal", category: "mind", color: "orange", kind: "check", default_days: EVERY_DAY, default_target: 1, default_minutes: nil),
      Offer.new(id: "tidy", title: "Tidy for 10 minutes", category: "home", color: "orange", kind: "minutes", default_days: EVERY_DAY, default_target: 1, default_minutes: 10),
      Offer.new(id: "plan", title: "Plan tomorrow", category: "productivity", color: "blue", kind: "check", default_days: WEEKDAYS, default_target: 1, default_minutes: nil)
    ].freeze

    module_function

    def find(id)
      OFFERS.find { |offer| offer.id == id }
    end
  end
end
