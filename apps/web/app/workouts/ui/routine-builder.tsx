import { Button, Checkbox, Flex, Form, Input, Steps, Switch, Typography } from "antd";
import { useState } from "react";
import { WEEKDAY_LABELS, WEEKDAYS, type Weekday } from "../../habits/domain/habit";
import type { ActivityKind, Exercise, Routine, RoutineInput } from "../domain/workout";
import { coverFileError } from "./cover-file";
import { RoutineCoverField } from "./routine-cover-field";
import { RoutineExerciseDrafts, type ExerciseDraft } from "./routine-exercise-drafts";

type RoutineBuilderProps = {
  exercises: Exercise[];
  routine?: Routine;
  submitLabel?: string;
  onCreateExercise: (name: string, activityKind: ActivityKind) => Promise<Exercise>;
  onSubmit: (input: RoutineInput, cover: File | null) => Promise<void>;
  onOpenExercise: (exerciseId: number) => void;
};

type FormValues = {
  name: string;
  notes?: string;
  schedule_days?: Weekday[];
  repeats?: boolean;
};

function draftsFromRoutine(routine?: Routine): ExerciseDraft[] {
  return (routine?.exercises ?? []).map((item) => ({
    exercise_id: item.exercise_id,
    name: item.exercise_name,
    measure_kind: item.measure_kind,
    target_sets: item.target_sets,
    target_reps: item.target_reps,
    target_weight: item.target_weight,
    target_duration_seconds: item.target_duration_seconds,
    target_intensity: item.target_intensity,
  }));
}

export function RoutineBuilder({
  exercises,
  routine,
  submitLabel = "Save routine",
  onCreateExercise,
  onSubmit,
  onOpenExercise,
}: RoutineBuilderProps) {
  const [form] = Form.useForm<FormValues>();
  const [drafts, setDrafts] = useState<ExerciseDraft[]>(() => draftsFromRoutine(routine));
  const [cover, setCover] = useState<File | null>(null);
  const [coverError, setCoverError] = useState<string>();
  const [listError, setListError] = useState<string>();
  const [step, setStep] = useState(0);

  function keepCoverOnDetails() {
    if (!cover) return false;
    const problem = coverFileError(cover);
    if (!problem) return false;
    setCoverError(problem);
    setStep(0);
    return true;
  }

  async function goToActivities() {
    await form.validateFields(["name"]);
    if (keepCoverOnDetails()) return;
    setCoverError(undefined);
    setListError(undefined);
    setStep(1);
  }

  async function handleFinish(values: FormValues) {
    if (step === 0) {
      await goToActivities();
      return;
    }
    if (keepCoverOnDetails()) return;
    if (drafts.length === 0) {
      setListError("Add at least one exercise");
      setStep(1);
      return;
    }
    setListError(undefined);
    try {
      await onSubmit(
        {
          name: values.name.trim(),
          notes: values.notes?.trim() ?? "",
          schedule_days: values.schedule_days ?? [],
          repeats: values.repeats ?? true,
          exercises: drafts.map(({ name: _name, measure_kind: _kind, ...row }) => row),
        },
        cover,
      );
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not save routine";
      if (text.toLowerCase().includes("cover")) {
        setCoverError(text);
        setStep(0);
        return;
      }
      setListError(text);
      return;
    }
    if (routine) return;
    form.resetFields();
    setDrafts([]);
    setCover(null);
    setStep(0);
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      requiredMark={false}
      noValidate
      initialValues={{
        name: routine?.name,
        notes: routine?.notes ?? undefined,
        schedule_days: (routine?.schedule_days as Weekday[] | undefined) ?? [1, 3, 5],
        repeats: routine?.repeats ?? true,
      }}
    >
      <Steps
        className="mb-6"
        current={step}
        items={[{ title: "Details" }, { title: "Activities" }]}
      />

      <div className={step === 0 ? undefined : "hidden"}>
        <div className="grid gap-x-4 md:grid-cols-2">
          <Form.Item name="name" label="Routine name" rules={[{ required: true, message: "Name is required" }]}>
            <Input placeholder="Push" maxLength={80} />
          </Form.Item>
          <Form.Item name="repeats" label="Repeat weekly" valuePropName="checked">
            <Switch />
          </Form.Item>
        </div>
        <Form.Item label="Cover">
          <RoutineCoverField
            coverUrl={routine?.cover_url}
            file={cover}
            error={coverError}
            onChange={setCover}
            onError={setCoverError}
          />
        </Form.Item>
        <Form.Item name="notes" label="Notes">
          <Input.TextArea rows={3} maxLength={2000} />
        </Form.Item>
        <Form.Item
          name="schedule_days"
          label="Weekdays"
          help="Like habits: which days this routine repeats."
        >
          <Checkbox.Group
            options={WEEKDAYS.map((day) => ({ label: WEEKDAY_LABELS[day], value: day }))}
          />
        </Form.Item>
      </div>

      <div className={step === 1 ? undefined : "hidden"}>
        <RoutineExerciseDrafts
          exercises={exercises}
          drafts={drafts}
          onCreateExercise={onCreateExercise}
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
                <Button type="primary" htmlType="submit">
                  {submitLabel}
                </Button>
              </Flex>
            </>
          }
        />
      </div>

      <div className={step === 0 ? undefined : "hidden"}>
        <Button type="primary" htmlType="button" onClick={() => void goToActivities()}>
          Next
        </Button>
      </div>
    </Form>
  );
}
