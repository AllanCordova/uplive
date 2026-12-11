Rails.application.routes.draw do
  mount Rswag::Ui::Engine => "/api-docs"
  mount Rswag::Api::Engine => "/api-docs"

  get "up" => "rails/health#show", as: :rails_health_check

  post "sign_up", to: "registrations#create"
  post "sign_in", to: "sessions#create"
  delete "sign_out", to: "sessions#destroy"
  get "me", to: "sessions#me"
  delete "account", to: "accounts#destroy"

  post "email_verification", to: "email_verifications#create"
  post "email_verification/resend", to: "email_verifications#resend"

  post "password_reset", to: "password_resets#create"
  patch "password_reset", to: "password_resets#update"
  patch "password", to: "passwords#update"

  resources :tasks, only: %i[index show create update destroy] do
    collection do
      patch :reorder
      delete :all, action: :destroy_all
    end
  end

  resources :habits, only: %i[index show create update destroy] do
    collection do
      patch :reorder
      resource :overview, only: :show, controller: "habits_overview"
    end
    resources :check_ins, only: %i[index update], controller: "habit_check_ins"
    resource :stats, only: :show, controller: "habit_stats"
  end
end
