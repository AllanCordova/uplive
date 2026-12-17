# frozen_string_literal: true

module PerformanceComposition
  module_function

  def settings_repository
    Performance::ActiveRecordPerformanceSettingsRepository.new
  end

  def source
    Performance::ActiveRecordEnergyBalanceSource.new(settings_repository:)
  end

  def get_energy_balance = Performance::GetEnergyBalance.new(source:)
  def get_settings = Performance::GetPerformanceSettings.new(repository: settings_repository)
  def update_settings = Performance::UpdatePerformanceSettings.new(repository: settings_repository)
  def energy_bonus = Nutrition::PerformanceEnergyBonus.new(source:)
  def strength_source = Performance::ActiveRecordStrengthSource.new
  def get_strength = Performance::GetStrengthProgress.new(source: strength_source)
  def sport_milestones = Performance::ActiveRecordSportMilestoneRepository.new
  def get_sport_practice = Performance::GetSportPractice.new(source: Performance::ActiveRecordSportPracticeSource.new(milestones: sport_milestones), milestones: sport_milestones)
  def create_sport_milestone = Performance::CreateSportMilestone.new(milestones: sport_milestones)
  def complete_sport_milestone = Performance::CompleteSportMilestone.new(milestones: sport_milestones)
  def destroy_sport_milestone = Performance::DestroySportMilestone.new(milestones: sport_milestones)
  def seasons = Performance::ActiveRecordSeasonRepository.new
  def life_source = Performance::ActiveRecordLifePictureSource.new(strength: strength_source)
  def life_picture = Performance::GetLifePicture.new(seasons:, source: life_source)
  def get_life_picture = life_picture
  def rename_season = Performance::RenameSeason.new(seasons:, picture: life_picture)
  def close_season = Performance::CloseSeason.new(seasons:, source: life_source, picture: life_picture)
  def set_vitality_habits = Performance::SetVitalityHabits.new(seasons:, picture: life_picture)
end
