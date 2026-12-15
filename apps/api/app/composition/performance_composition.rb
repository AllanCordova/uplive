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
end
