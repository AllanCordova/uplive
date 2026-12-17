import type { Routine, RoutineInput } from "../domain/workout";
import { buildRoutineInput, type ExerciseDraft, type RoutineFormValues } from "./routine-draft";

type FinishRoutineArgs = {
  values: RoutineFormValues;
  drafts: ExerciseDraft[];
  cover: File | null;
  step: number;
  routine?: Routine;
  keepCoverOnDetails: () => boolean;
  setListError: (value?: string) => void;
  setStep: (step: number) => void;
  setSaving: (saving: boolean) => void;
  setCoverError: (value?: string) => void;
  setCover: (file: File | null) => void;
  setDrafts: (drafts: ExerciseDraft[]) => void;
  resetFields: () => void;
  markClean: () => void;
  touch: () => void;
  onSubmit: (input: RoutineInput, cover: File | null) => Promise<void>;
};

export function resetRoutineDraft(
  resetFields: () => void,
  setDrafts: (drafts: ExerciseDraft[]) => void,
  setCover: (file: File | null) => void,
  setStep: (step: number) => void,
) {
  resetFields();
  setDrafts([]);
  setCover(null);
  setStep(0);
}

export async function finishRoutineDraft({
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
  resetFields,
  markClean,
  touch,
  onSubmit,
}: FinishRoutineArgs) {
  if (keepCoverOnDetails()) throw new Error("Check the cover");
  if (drafts.length === 0) {
    setListError("Add at least one exercise");
    if (step === 0) setStep(1);
    throw new Error("Add at least one exercise");
  }
  setListError(undefined);
  setSaving(true);
  try {
    markClean();
    await onSubmit(buildRoutineInput(values, drafts), cover);
    if (routine) return;
    resetRoutineDraft(resetFields, setDrafts, setCover, setStep);
  } catch (error) {
    touch();
    const text = error instanceof Error ? error.message : "Could not save routine";
    if (text.toLowerCase().includes("cover")) {
      setCoverError(text);
      setStep(0);
    }
    setListError(text);
    throw error;
  } finally {
    setSaving(false);
  }
}
