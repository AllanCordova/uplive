import { App, Spin } from "antd";
import { useState } from "react";
import type { Route } from "./+types/teacher";
import { AppHeader } from "../auth/ui/app-header";
import { requireTeacher } from "../auth/require-teacher";
import { PageHeader } from "../components/page-header";
import { teacherServices } from "../teacher/composition";
import type { TeacherUser } from "../teacher/domain/teacher-user";
import { AccessLinkModal } from "../teacher/ui/access-link-modal";
import { TeacherUserActionsModal } from "../teacher/ui/teacher-user-actions-modal";
import { TeacherUserList } from "../teacher/ui/teacher-user-list";

export function meta() {
  return [{ title: "upLive — Teacher" }];
}

export async function clientLoader() {
  const user = await requireTeacher();
  const users = await teacherServices.listUsers();
  return { user, users };
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4">
      <Spin size="large" tip="Loading users…" />
    </main>
  );
}

export default function TeacherRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const [actionsUser, setActionsUser] = useState<TeacherUser>();
  const [creatingAccessLink, setCreatingAccessLink] = useState(false);
  const [linkUser, setLinkUser] = useState<TeacherUser>();
  const [linkUrl, setLinkUrl] = useState<string>();

  async function createAccessLink(user: TeacherUser) {
    setCreatingAccessLink(true);
    try {
      const link = await teacherServices.createAccessLink(user.id);
      setActionsUser(undefined);
      setLinkUser(user);
      setLinkUrl(link.url);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not create the access link");
    } finally {
      setCreatingAccessLink(false);
    }
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:py-10">
        <PageHeader title="Teacher" subtitle="Pick a person, then view workouts, build a routine, or create an access link." />
        <TeacherUserList users={loaderData.users} onOpenActions={setActionsUser} />
      </main>
      <TeacherUserActionsModal
        user={actionsUser}
        creatingAccessLink={creatingAccessLink}
        onCreateAccessLink={(user) => void createAccessLink(user)}
        onClose={() => setActionsUser(undefined)}
      />
      <AccessLinkModal
        open={Boolean(linkUrl)}
        userName={linkUser?.name}
        url={linkUrl}
        onClose={() => {
          setLinkUrl(undefined);
          setLinkUser(undefined);
        }}
      />
    </div>
  );
}
