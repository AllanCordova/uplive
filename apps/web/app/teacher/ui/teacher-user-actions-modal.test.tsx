import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { TeacherUser } from "../domain/teacher-user";
import { TeacherUserActionsModal } from "./teacher-user-actions-modal";

const USER: TeacherUser = {
  id: 9,
  name: "Student",
  email: "student@example.com",
  email_verified: true,
  role: "member",
};

describe("TeacherUserActionsModal", () => {
  it("shows workout and access-link actions for the selected user", async () => {
    const user = userEvent.setup();
    const onCreateAccessLink = vi.fn();

    render(
      <AppProviders>
        <MemoryRouter>
          <TeacherUserActionsModal
            user={USER}
            creatingAccessLink={false}
            onCreateAccessLink={onCreateAccessLink}
            onClose={() => undefined}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    expect(screen.getByRole("link", { name: /Workouts/ })).toHaveAttribute("href", "/teacher/users/9/routines");
    expect(screen.getByRole("link", { name: /Build workout/ })).toHaveAttribute(
      "href",
      "/teacher/users/9/routines/new",
    );

    await user.click(screen.getByRole("button", { name: /Access link/ }));

    expect(onCreateAccessLink).toHaveBeenCalledWith(USER);
  });
});
