import { ArrowRightOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Form, Steps, Typography } from "antd";
import { useState } from "react";
import type { ActivityKind, Exercise, LinkedHabitOption, Routine, RoutineInput } from "../domain/workout";
import { coverFileError } from "./cover-file";
import { RoutineDetailsStep } from "./routine-details-step";
import {
  buildRoutineInput,
  draftsFromRoutine,
  initialRoutineValues,
  type ExerciseDraft,
  type RoutineFormValues,
} from "./routine-draft";
import { RoutineDraftPanel } from "./routine-draft-panel";
import { RoutineExerciseDrafts } from "./routine-exercise-drafts";

type RoutineBuilderProps = {
  exercises: Exercise[];
  habits?: LinkedHabitOption[];
  routine?: Routine;
  title?: string;
  submitLabel?: string;
  onCreateCustomExercise: (activityKind: ActivityKind) => void;
  onSubmit: (input: RoutineInput, cover: File | null) => Promise<void>;
  onOpenExercise: (exerciseId: number) => void;
};

export function RoutineBuilder({
  exercises,
  habits = [],
  routine,
  title = "New routine",
  submitLabel = "Save routine",
  onCreateCustomExercise,
  onSubmit,
  onOpenExercise,
}: RoutineBuilderProps) {
  const [form] = Form.useForm<RoutineFormValues>();
  const [drafts, setDrafts] = useState<ExerciseDraft[]>(() => draftsFromRoutine(routine));
  const [cover, setCover] = useState<File | null>(null);
  const [coverError, setCoverError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function keepCoverOnDetails() {
    if (!cover) return false;
    const problem = coverFileError(cover);
    if (!problem) return false;
    setCoverError(problem);
    setStep(0);
    return true;
  }

  async function goToActivities() {
    try {
      await form.validateFields(["name"]);
    } catch {
      return;
    }
    if (keepCoverOnDetails()) return;
    setCoverError(undefined);
    setListError(undefined);
    setStep(1);
  }

  async function handleFinish(values: RoutineFormValues) {
    if (keepCoverOnDetails()) return;
    if (drafts.length === 0) {
      if (step === 0) {
        if (routine) setListError("Add at least one exercise");
        setStep(1);
        return;
      }
      setListError("Add at least one exercise");
      return;
    }
    setListError(undefined);
    setSaving(true);
    try {
      await onSubmit(buildRoutineInput(values, drafts), cover);
      if (routine) return;
      form.resetFields();
      setDrafts([]);
      setCover(null);
      setStep(0);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not save routine";
      if (text.toLowerCase().includes("cover")) {
        setCoverError(text);
        setStep(0);
        return;
      }
      setListError(text);
    } finally {
      setSaving(false);
    }
  }

  const cardExtra =
    step === 0 ? (
      <Button
        type="primary"
        icon={<ArrowRightOutlined />}
        aria-label="Next step"
        title="Next"
        htmlType="button"
        onClick={() => void goToActivities()}
      />
    ) : (
      <span className="lg:hidden">
        <Button icon={<UnorderedListOutlined />} htmlType="button" onClick={() => setDrawerOpen(true)}>
          In this routine ({drafts.length})
        </Button>
      </span>
    );

  return (
    <div
      className={
        step === 1
          ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem] lg:items-stretch"
          : undefined
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark={false}
        noValidate
        className="min-w-0 h-full"
        initialValues={initialRoutineValues(routine)}
      >
        <Card title={title} extra={cardExtra} className="h-full shadow-sm">
          <Steps
            className="mb-6"
            current={step}
            onChange={(next) => (next === 1 ? void goToActivities() : setStep(0))}
            items={[{ title: "Details" }, { title: "Activities" }]}
          />
          <div hidden={step !== 0} className={step === 0 ? undefined : "hidden"}>
            <RoutineDetailsStep
              coverUrl={routine?.cover_url}
              cover={cover}
              coverError={coverError}
              habits={habits}
              submitLabel={submitLabel}
              saving={saving}
              canSave={drafts.length > 0}
              error={listError}
              onCoverChange={setCover}
              onCoverError={setCoverError}
            />
          </div>
          <div hidden={step !== 1} className={step === 1 ? undefined : "hidden"}>
            <RoutineExerciseDrafts
              exercises={exercises}
              drafts={drafts}
              onCreateCustomExercise={onCreateCustomExercise}
              onOpenExercise={onOpenExercise}
              onChange={(next) => {
                setDrafts(next);
                if (next.length) setListError(undefined);
              }}
              footer={
                <>
                  {listError ? <Typography.Text type="danger">{listError}</Typography.Text> : null}
                  <Flex justify="space-between" gap={8} wrap>
                    <Button htmlType="button" onClick={() => setStep(0)}>
                      Back
                    </Button>
                    <Button type="primary" htmlType="submit" loading={saving}>
                      {submitLabel}
                    </Button>
                  </Flex>
                </>
              }
            />
          </div>
        </Card>
      </Form>
      {step === 1 ? (
        <RoutineDraftPanel
          drafts={drafts}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
          onOpenExercise={onOpenExercise}
          onRemove={(index) => setDrafts((current) => current.filter((_, i) => i !== index))}
        />
      ) : null}
    </div>
  );
}
