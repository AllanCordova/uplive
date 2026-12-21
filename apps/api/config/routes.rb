Rails.application.routes.draw do
  mount Rswag::Ui::Engine => "/api-docs"
  mount Rswag::Api::Engine => "/api-docs"

  get "up" => "rails/health#show", as: :rails_health_check

  post "sign_up", to: "registrations#create"
  post "sign_in", to: "sessions#create"
  delete "sign_out", to: "sessions#destroy"
  get "me", to: "sessions#me"
  delete "account", to: "accounts#destroy"
  patch "account", to: "accounts#update"

  post "email_verification", to: "email_verifications#create"
  post "email_verification/resend", to: "email_verifications#resend"

  post "password_reset", to: "password_resets#create"
  patch "password_reset", to: "password_resets#update"
  patch "password", to: "passwords#update"

  scope :teacher do
    get "users", to: "teacher_users#index"
    get "users/:id", to: "teacher_users#show"
    get "users/:id/exercises", to: "teacher_users#exercises"
    get "users/:id/habits", to: "teacher_users#habits"
    get "users/:user_id/routines", to: "teacher_routines#index"
    post "users/:user_id/routines", to: "teacher_routines#create"
    get "users/:user_id/routines/:id", to: "teacher_routines#show"
    delete "users/:user_id/routines/:id", to: "teacher_routines#destroy"
    post "users/:id/access_link", to: "teacher_users#access_link"
  end

  post "access_links/redeem", to: "access_links#redeem"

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

  resources :exercises, only: %i[index show create update destroy]
  resources :routines, only: %i[index show create update destroy] do
    member { post :cover, to: "routine_covers#create" }
  end
  get "routine_covers/:filename", to: "routine_covers#show", constraints: { filename: /[a-f0-9]{32}\.(png|jpg|webp)/ }
  resources :workout_rest_days, only: %i[index update]
  resources :workout_sessions, only: %i[index show create destroy] do
    member do
      post :complete
      patch "sets/:set_id", action: :update_set
    end
  end

  resources :foods, only: %i[index create update destroy] do
    collection { get :search }
  end
  resources :saved_meals, only: %i[index create update destroy] do
    member { post :log }
  end
  scope :nutrition do
    resource :goal, only: %i[show update], controller: "nutrition_goals"
    get :diary, to: "nutrition_diary#show"
    get "entries/:id", to: "nutrition_diary#show_entry"
    post :entries, to: "nutrition_diary#create_entry"
    patch "entries/:id", to: "nutrition_diary#update_entry"
    delete "entries/:id", to: "nutrition_diary#destroy_entry"
    post "entries/copy", to: "nutrition_diary#copy"
    get :body_weights, to: "body_weights#index"
    put "body_weights/:date", to: "body_weights#update"
    delete "body_weights/:date", to: "body_weights#destroy"
    get :adaptive_suggestion, to: "body_weights#suggestion"
  end

  resource :objectives, only: %i[show update] do
    post :apply
  end

  scope :performance do
    resource :settings, only: %i[show update], controller: "performance_settings"
    get :energy_balance, to: "performance_energy#show"
    get :strength, to: "performance_strength#show"
    get :sports, to: "performance_sports#show"
    get :life, to: "performance_life#show"
    put :vitality_habits, to: "performance_life#update_habits"
    patch "seasons/:id", to: "performance_life#update"
    post "seasons/:id/close", to: "performance_life#close"
    resources :milestones, only: %i[create update destroy], controller: "sport_milestones"
  end
end
