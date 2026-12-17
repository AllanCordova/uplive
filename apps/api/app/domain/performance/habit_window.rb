# frozen_string_literal: true

module Performance
  class HabitWindow
    def self.measure(habits:, check_ins:, from:, through:)
      lookup = check_ins.to_h { |row| [ [ row[:habit_id], row[:occurred_on] ], row[:count].to_i ] }
      scheduled = 0
      done = 0
      last = nil
      habits.each do |habit|
        start = [ from, habit[:created_on] ].max
        next if start > through

        (start..through).each do |date|
          next unless Array(habit[:schedule_days]).include?(date.wday)

          scheduled += 1
          next if lookup[[ habit[:id], date ]].to_i < habit[:target]

          done += 1
          last = date if last.nil? || date > last
        end
      end
      { percent: ::Performance::AttributeMath.percent(done, scheduled), last_on: last }
    end
  end
end
