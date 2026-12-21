import { Button, Card, Flex, Input, Typography } from "antd";
import { useState } from "react";
import type { Exercise, Routine } from "../../workouts/domain/workout";
import { buildLlmPrompt } from "../domain/build-llm-prompt";
import { parseLlmRoutines, type ParsedLlmRoutine } from "../domain/parse-llm-routine";
import { LlmRoutinePreview } from "./llm-routine-preview";

type LlmRoutinePanelProps = {
  studentName: string;
  exercises: Exercise[];
  savedIndexes: number[];
  onPreview: (count: number) => void;
  onApply: (routine: Routine, index: number) => void;
  onSaveAll: (routines: ParsedLlmRoutine[]) => Promise<void>;
};

export function LlmRoutinePanel({
  studentName,
  exercises,
  savedIndexes,
  onPreview,
  onApply,
  onSaveAll,
}: LlmRoutinePanelProps) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<ParsedLlmRoutine[]>();
  const prompt = buildLlmPrompt(studentName, exercises);
  const pending = preview?.filter((_, index) => !savedIndexes.includes(index)) ?? [];

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
  }

  function previewJson() {
    try {
      const parsed = parseLlmRoutines(raw, exercises);
      setPreview(parsed);
      onPreview(parsed.length);
      setError(undefined);
    } catch {
      setPreview(undefined);
      setError("Paste valid routine JSON from the external model.");
    }
  }

  async function saveAll() {
    const ready = pending.filter((item) => item.routine.exercises.length > 0);
    if (ready.length === 0) return;
    setSaving(true);
    try {
      await onSaveAll(ready);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Create from an external model" className="mb-6 shadow-sm">
      <Typography.Paragraph>
        Copy the prompt, send it to an external LLM with the student details, then paste one routine or a list of days.
      </Typography.Paragraph>
      <Flex gap={8} wrap className="mb-3">
        <Button onClick={() => void copyPrompt()}>Copy prompt</Button>
        <Button type="primary" onClick={previewJson} disabled={!raw.trim()}>
          Preview JSON
        </Button>
      </Flex>
      <Input.TextArea
        rows={8}
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        placeholder='[{"name":"Upper A","schedule_days":[1],"exercises":[{"name":"Bench Press","target_sets":3,"target_reps":8}]}]'
      />
      {error ? (
        <Typography.Text type="danger" className="!mt-3 !block">
          {error}
        </Typography.Text>
      ) : null}
      {preview ? (
        <div className="mt-4 flex flex-col gap-3">
          {preview.map((item, index) => (
            savedIndexes.includes(index) ? null : (
              <LlmRoutinePreview
                key={`${item.routine.name}-${index}`}
                routine={item.routine}
                unmatchedNames={item.unmatchedNames}
                onEdit={() => onApply(item.routine, index)}
              />
            )
          ))}
          <Button
            type="primary"
            loading={saving}
            disabled={pending.every((item) => item.routine.exercises.length === 0)}
            onClick={() => void saveAll()}
          >
            {pending.length > 1 ? "Save all routines" : "Save this routine"}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
