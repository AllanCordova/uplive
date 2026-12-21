import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { TeacherUser } from "../domain/teacher-user";
import { TeacherUserList } from "./teacher-user-list";

const USER: TeacherUser = {
  id: 9,
  name: "Student",
  email: "student@example.com",
  email_verified: true,
  role: "member",
};

describe("TeacherUserList", () => {
  it("opens row actions from the overflow button", async () => {
    const user = userEvent.setup();
    const onOpenActions = vi.fn();

    render(
      <AppProviders>
        <TeacherUserList users={[USER]} onOpenActions={onOpenActions} />
      </AppProviders>,
    );

    expect(screen.queryByRole("button", { name: "Workouts" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Build workout" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Access link" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Actions for Student" }));

    expect(onOpenActions).toHaveBeenCalledWith(USER);
  });
});
