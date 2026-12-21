import { Button, Card, Flex, Form, Steps, Typography } from "antd";
import { useState } from "react";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import type { ActivityKind, Exercise, LinkedHabitOption, Routine, RoutineInput } from "../domain/workout";
import { coverFileError } from "./cover-file";
import { RoutineDetailsStep } from "./routine-details-step";
import { RoutineBuilderExtra } from "./routine-builder-extra";
import { finishRoutineDraft, resetRoutineDraft } from "./routine-builder-finish";
import { draftsFromRoutine, initialRoutineValues, type ExerciseDraft, type RoutineFormValues } from "./routine-draft";
import { RoutineDraftPanel } from "./routine-draft-panel";
import { RoutineExerciseDrafts } from "./routine-exercise-drafts";

type RoutineBuilderProps = {
  exercises: Exercise[];
  habits?: LinkedHabitOption[];
  routine?: Routine;
  title?: string;
  submitLabel?: string;
  hideCover?: boolean;
  onCreateCustomExercise?: (activityKind: ActivityKind) => void;
  onSubmit: (input: RoutineInput, cover: File | null) => Promise<void>;
  onOpenExercise: (exerciseId: number) => void;
  onLeave?: () => void;
};

export function RoutineBuilder({
  exercises,
  habits = [],
  routine,
  title = "New routine",
  submitLabel = "Save routine",
  hideCover = false,
  onCreateCustomExercise,
  onSubmit,
  onOpenExercise,
  onLeave,
}: RoutineBuilderProps) {
  const [form] = Form.useForm<RoutineFormValues>();
  const [drafts, setDrafts] = useState<ExerciseDraft[]>(() => draftsFromRoutine(routine));
  const [cover, setCover] = useState<File | null>(null);
  const [coverError, setCoverError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const leave = useUnsavedChanges();

  function keepCoverOnDetails() {
    if (hideCover || !cover) return false;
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

  function leaveEditor() {
    if (onLeave) {
      onLeave();
      return;
    }
    resetRoutineDraft(() => form.resetFields(), setDrafts, setCover, setStep);
  }

  function handleFinish(values: RoutineFormValues) {
    return finishRoutineDraft({
      values,
      drafts,
      cover,
      step,
      routine,
      keepCoverOnDetails,
      setListError,
      setStep,
      setSaving,
      setCoverError,
      setCover,
      setDrafts,
      resetFields: () => form.resetFields(),
      markClean: leave.markClean,
      touch: leave.touch,
      onSubmit,
    });
  }

  const cardExtra = (
    <RoutineBuilderExtra step={step} draftCount={drafts.length} onNext={() => void goToActivities()} onOpenList={() => setDrawerOpen(true)} />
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
        onFinish={(values) => {
          handleFinish(values).catch(() => undefined);
        }}
        onValuesChange={() => leave.touch()}
        requiredMark={false}
        noValidate
        className="min-w-0 h-full"
        initialValues={initialRoutineValues(routine)}
      >
        <Card title={title} extra={cardExtra} className="h-full shadow-sm">
          <Steps
            size="small"
            responsive={false}
            className="!mb-5"
            current={step}
            onChange={(next) => (next === 1 ? void goToActivities() : setStep(0))}
            items={[{ title: "Details" }, { title: "Activities" }]}
          />
          <div hidden={step !== 0} className={step === 0 ? undefined : "hidden"}>
            <RoutineDetailsStep
              hideCover={hideCover}
              coverUrl={routine?.cover_url}
              cover={cover}
              coverError={coverError}
              habits={habits}
              submitLabel={submitLabel}
              saving={saving}
              canSave={drafts.length > 0}
              error={listError}
              onNext={() => void goToActivities()}
              onBack={() => leave.requestLeave(leaveEditor)}
              onCoverChange={(file) => {
                leave.touch();
                setCover(file);
              }}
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
                leave.touch();
                setDrafts(next);
                if (next.length) setListError(undefined);
              }}
              footer={
                <>
                  {listError ? <Typography.Text type="danger">{listError}</Typography.Text> : null}
                  <Flex align="center" justify="space-between" gap={8}>
                    <Flex gap={6}>
                      <Button htmlType="button" onClick={() => setStep(0)}>Back</Button>
                      <Button type="text" htmlType="button" disabled={saving} onClick={() => leave.requestLeave(leaveEditor)}>
                        Cancel
                      </Button>
                    </Flex>
                    <Button type="primary" htmlType="submit" loading={saving} className="flex-1 sm:flex-none">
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
          onChange={(next) => {
            leave.touch();
            setDrafts(next);
          }}
        />
      ) : null}
      <UnsavedChangesModal open={leave.open} saving={saving} onKeep={leave.keepEditing} onDiscard={leave.discard} onSave={() => void leave.saveAndLeave(() => handleFinish(form.getFieldsValue(true)))} />
    </div>
  );
}
