import { App, Button, Modal, Typography } from "antd";
import { useEffect, useState } from "react";
import { localTodayIso } from "../../habits/domain/habit";
import { objectiveGateway } from "../composition";
import type { ObjectiveAnswers, ObjectiveProfile } from "../domain/objective";
import type { ObjectiveGateway } from "../domain/objective-gateway";
import { presentAnswers } from "../domain/objective-flow";
import { currentQuestion } from "../domain/objective-questions";
import { ObjectivesWizard } from "./objectives-wizard";

type ObjectivesGateProps = {
  gateway?: ObjectiveGateway;
  onApplied?: () => void;
};

export function ObjectivesGate({ gateway = objectiveGateway, onApplied }: ObjectivesGateProps) {
  const { message } = App.useApp();
  const [profile, setProfile] = useState<ObjectiveProfile | null>(null);
  const [answers, setAnswers] = useState<ObjectiveAnswers | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    gateway.show().then((next) => {
      if (!active) return;
      setProfile(next);
      setAnswers(next.answers);
      setOpen(next.status === "pending");
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [gateway]);

  if (!profile || !answers || profile.status === "completed") return null;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {profile.status === "dismissed" && !open ? (
        <Button
          type="primary"
          className="!fixed !right-4 !bottom-[calc(var(--mobile-tab-bar-height)+env(safe-area-inset-bottom)+0.75rem)] !z-50 md:!right-8 md:!bottom-6"
          onClick={() => setOpen(true)}
        >
          Set your goals
        </Button>
      ) : null}
      <Modal
        open={open}
        centered
        title={
          <Typography.Title level={2} className="!mb-0 !text-center !font-serif !text-[1.75rem] !leading-tight">
            {currentQuestion(presentAnswers(answers)).title}
          </Typography.Title>
        }
        footer={null}
        closable={false}
        mask={{ closable: false }}
        width="min(40rem, calc(100vw - 2rem))"
        styles={{
          container: { padding: "2rem 1.75rem 1.5rem" },
          header: { marginBottom: 12 },
          body: { maxHeight: "70dvh", overflowY: "auto" },
        }}
      >
        <ObjectivesWizard
          answers={answers}
          busy={busy}
          onChange={setAnswers}
          onPersist={(next) => run(async () => {
            const saved = await gateway.save({ answers: next });
            setProfile(saved);
            setAnswers(saved.answers);
          })}
          onDismiss={(next) => run(async () => {
            const saved = await gateway.save({ status: "dismissed", answers: next });
            setProfile(saved);
            setAnswers(saved.answers);
            setOpen(false);
          })}
          onApply={(next) => run(async () => {
            const saved = await gateway.apply({ answers: next, today: localTodayIso() });
            setProfile(saved);
            setAnswers(saved.answers);
            setOpen(false);
            onApplied?.();
            message.success("Your setup is ready");
          })}
        />
      </Modal>
    </>
  );
}
