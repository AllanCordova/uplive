# frozen_string_literal: true

module Performance
  class TaskWindow
    def self.measure(tasks:)
      return { percent: nil, last_on: nil } if tasks.empty?

      done = tasks.count { |task| task[:completed] }
      { percent: ::Performance::AttributeMath.percent(done, tasks.size), last_on: tasks.filter_map { |task| task[:completed_on] }.max }
    end
  end
end
