# frozen_string_literal: true

# db:prepare runs seeds when it creates a new database (including CI test DBs).
# Keep sample data out of test so RSpec starts from an empty Task table.
return unless Rails.env.development?

user = User.find_or_create_by!(email: "demo@uplive.local") do |record|
  record.name = "Demo User"
  record.password = "password1"
  record.email_verified_at = Time.current
end

Task.where(user:).delete_all

priorities = %w[none low medium high]

50.times do |index|
  number = index + 1
  Task.create!(
    user:,
    title: "Sample task #{number}",
    description: (number.even? ? "Mock description for task #{number}" : nil),
    priority: priorities[number % priorities.length],
    starred: number % 7 == 0,
    status: (number % 11 == 0 ? "completed" : "pending"),
    due_at: (number % 5 == 0 ? number.days.from_now.change(hour: 12) : nil)
  )
end

puts "Seeded #{Task.where(user:).count} tasks for #{user.email}"
