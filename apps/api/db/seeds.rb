# frozen_string_literal: true

# db:prepare runs seeds when it creates a new database (including CI test DBs).
# Keep sample data out of test so RSpec starts from an empty Task table.
return unless Rails.env.development?

Task.delete_all

50.times do |index|
  number = index + 1
  Task.create!(
    title: "Sample task #{number}",
    description: (number.even? ? "Mock description for task #{number}" : nil)
  )
end

puts "Seeded #{Task.count} tasks"
