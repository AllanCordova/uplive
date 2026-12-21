class AddRoleToUsers < ActiveRecord::Migration[8.1]
  TEACHER_EMAILS = [
    "allanlegendes2017@gmail.com",
    "allanlegendes2017@gmai.com"
  ].freeze

  def up
    add_column :users, :role, :string, null: false, default: "member"
    add_index :users, :role
    quoted = TEACHER_EMAILS.map { |email| connection.quote(email) }.join(", ")
    execute "UPDATE users SET role = 'teacher' WHERE email IN (#{quoted})"
  end

  def down
    remove_index :users, :role
    remove_column :users, :role
  end
end
