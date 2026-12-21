import { Alert, Button, Flex, Form, Input, Segmented, Select, Switch } from "antd";
import { useState } from "react";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import {
  defaultMeasureKind,
  exerciseInputSchema,
  initialExerciseValues,
  isHttpUrl,
  mapExerciseFieldErrors,
  type ExerciseFieldErrors,
  type ExerciseInputForm,
} from "../domain/exercise-input-schema";
import {
  MEASURE_KIND_LABELS,
  MEASURE_KINDS,
  MUSCLE_GROUP_LABELS,
  MUSCLE_GROUPS,
  type ActivityKind,
  type Exercise,
  type ExerciseInput,
  type MeasureKind,
  type MuscleGroup,
} from "../domain/workout";
import { ACTIVITY_KIND_OPTIONS } from "./activity-kind-options";

type FormValues = {
  name: string;
  activity_kind: ActivityKind;
  measure_kind: MeasureKind;
  muscle_group: MuscleGroup;
  supports_distance?: boolean;
  home?: boolean;
  description?: string;
  gif_url?: string;
};

type ExerciseFormProps = {
  initial?: Exercise;
  initialActivityKind?: ActivityKind;
  submitLabel?: string;
  onSubmit: (input: ExerciseInput) => Promise<void>;
  onCancel?: () => void;
};

const MEASURE_OPTIONS = MEASURE_KINDS.map((value) => ({ value, label: MEASURE_KIND_LABELS[value] }));
const MUSCLE_OPTIONS = MUSCLE_GROUPS.map((value) => ({ value, label: MUSCLE_GROUP_LABELS[value] }));

export function ExerciseForm({
  initial,
  initialActivityKind = "strength",
  submitLabel = "Create exercise",
  onSubmit,
  onCancel,
}: ExerciseFormProps) {
  const [form] = Form.useForm<FormValues>();
  const [fieldErrors, setFieldErrors] = useState<ExerciseFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [measureTouched, setMeasureTouched] = useState(Boolean(initial));
  const [distanceTouched, setDistanceTouched] = useState(Boolean(initial));
  const [pending, setPending] = useState(false);
  const leave = useUnsavedChanges();
  const activityKind =
    Form.useWatch("activity_kind", form) ?? initial?.activity_kind ?? initialActivityKind;
  const previewUrl = Form.useWatch("gif_url", form)?.trim();

  async function handleFinish(values: FormValues) {
    setFormError(null);
    const parsed = exerciseInputSchema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(mapExerciseFieldErrors(parsed.error));
      throw new Error("Check the exercise");
    }
    setFieldErrors({});
    setPending(true);
    try {
      const supports_distance =
        parsed.data.activity_kind === "cardio" ? Boolean(parsed.data.supports_distance) : false;
      leave.markClean();
      await onSubmit({ ...parsed.data, supports_distance, home: Boolean(parsed.data.home) });
    } catch (error) {
      leave.touch();
      setFormError(error instanceof Error ? error.message : "Could not save exercise");
      throw error;
    } finally {
      setPending(false);
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      noValidate
      initialValues={initialExerciseValues(initial, initialActivityKind)}
      onFinish={(values) => {
        handleFinish(values).catch(() => undefined);
      }}
      onValuesChange={(changed) => {
        leave.touch();
        if (changed.activity_kind) {
          if (!measureTouched) form.setFieldValue("measure_kind", defaultMeasureKind(changed.activity_kind));
          if (changed.activity_kind !== "cardio") form.setFieldValue("supports_distance", false);
          else if (!distanceTouched) form.setFieldValue("supports_distance", true);
        }
        const key = Object.keys(changed)[0] as keyof ExerciseInputForm | undefined;
        if (key && fieldErrors[key]) setFieldErrors((current) => ({ ...current, [key]: undefined }));
      }}
    >
      <Form.Item label="Name" name="name" validateStatus={fieldErrors.name ? "error" : undefined} help={fieldErrors.name}>
        <Input placeholder="e.g. Bulgarian Split Squat" maxLength={100} />
      </Form.Item>

      <Form.Item label="Activity type" name="activity_kind">
        <Segmented
          className="w-full sm:w-auto [&_.ant-segmented-group]:grid [&_.ant-segmented-group]:grid-cols-3 sm:[&_.ant-segmented-group]:flex"
          options={ACTIVITY_KIND_OPTIONS}
        />
      </Form.Item>

      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item
          label="Tracking format"
          name="measure_kind"
          validateStatus={fieldErrors.measure_kind ? "error" : undefined}
          help={fieldErrors.measure_kind}
        >
          <Select onChange={() => setMeasureTouched(true)} options={MEASURE_OPTIONS} />
        </Form.Item>
        <Form.Item
          label="Muscle group"
          name="muscle_group"
          validateStatus={fieldErrors.muscle_group ? "error" : undefined}
          help={fieldErrors.muscle_group}
        >
          <Select options={MUSCLE_OPTIONS} />
        </Form.Item>
      </div>

      {activityKind === "cardio" ? (
        <Form.Item label="Allow distance tracking (km)" name="supports_distance" valuePropName="checked">
          <Switch onChange={() => setDistanceTouched(true)} />
        </Form.Item>
      ) : null}

      <Form.Item label="Home exercise" name="home" valuePropName="checked">
        <Switch />
      </Form.Item>

      <Form.Item
        label="Description"
        name="description"
        validateStatus={fieldErrors.description ? "error" : undefined}
        help={fieldErrors.description}
      >
        <Input.TextArea rows={3} maxLength={2000} showCount placeholder="Optional cues, setup, or how-to notes." />
      </Form.Item>

      <Form.Item
        label="Demo GIF / image URL"
        name="gif_url"
        validateStatus={fieldErrors.gif_url ? "error" : undefined}
        help={fieldErrors.gif_url}
        extra="Optional: link to a GIF or image demonstrating this exercise."
      >
        <Input placeholder="https://example.com/demo.gif" />
      </Form.Item>

      {previewUrl && isHttpUrl(previewUrl) ? (
        <img src={previewUrl} alt="Exercise demo preview" className="mb-4 h-32 rounded-lg bg-slate-50 object-contain" />
      ) : null}

      {formError ? <Alert className="mb-4" type="error" showIcon message={formError} /> : null}

      <Flex gap={8} className="pt-1">
        <Button type="primary" htmlType="submit" loading={pending} className="flex-1 sm:flex-none">
          {submitLabel}
        </Button>
        {onCancel ? (
          <Button htmlType="button" disabled={pending} onClick={() => leave.requestLeave(onCancel)}>
            Cancel
          </Button>
        ) : null}
      </Flex>
      <UnsavedChangesModal
        open={leave.open}
        saving={pending}
        onKeep={leave.keepEditing}
        onDiscard={leave.discard}
        onSave={() => void leave.saveAndLeave(() => handleFinish(form.getFieldsValue(true)))}
      />
    </Form>
  );
}
