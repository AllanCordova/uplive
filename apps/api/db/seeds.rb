# frozen_string_literal: true

Task.delete_all

50.times do |index|
  number = index + 1
  Task.create!(
    title: "Sample task #{number}",
    description: (number.even? ? "Mock description for task #{number}" : nil)
  )
end

puts "Seeded #{Task.count} tasks"
