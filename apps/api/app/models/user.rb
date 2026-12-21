class User < ApplicationRecord
  has_secure_password

  has_many :sessions, dependent: :destroy
  has_one :access_link, dependent: :destroy
  has_many :tasks, dependent: :destroy
  has_many :habits, dependent: :destroy
  has_many :workout_sessions, dependent: :destroy
  has_many :workout_rest_days, dependent: :destroy
  has_many :routines, dependent: :destroy
  has_many :exercises, dependent: :destroy
  has_one :nutrition_goal, dependent: :destroy
  has_many :body_weight_logs, dependent: :destroy
  has_many :saved_meals, dependent: :destroy
  has_many :meal_entries, dependent: :destroy
  has_many :foods, dependent: :destroy
  has_one :performance_setting, dependent: :destroy
  has_many :sport_milestones, dependent: :destroy
  has_many :performance_seasons, dependent: :destroy
  has_many :vitality_habit_links, dependent: :destroy
  has_one :objective_profile, dependent: :destroy

  after_create :open_objective_profile

  ROLES = %w[member teacher].freeze

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :name, presence: true
  validates :email, presence: true, uniqueness: true
  validates :role, inclusion: { in: ROLES }
  validates :password, length: { minimum: 8 }, if: -> { password.present? }

  def email_verified?
    email_verified_at.present?
  end

  def teacher?
    role == "teacher"
  end

  private

  def open_objective_profile
    create_objective_profile!(status: "pending")
  end
end
