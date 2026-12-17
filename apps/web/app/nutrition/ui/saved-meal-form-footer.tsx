import { Button, Flex, Typography } from "antd";
import { UnsavedChangesModal } from "../../components/unsaved-changes";

type PerServing = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

type SavedMealFormFooterProps = {
  perServing: PerServing;
  submitting: boolean;
  submitLabel: string;
  leaveOpen: boolean;
  onCancel: () => void;
  onKeep: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export function SavedMealFormFooter({
  perServing,
  submitting,
  submitLabel,
  leaveOpen,
  onCancel,
  onKeep,
  onDiscard,
  onSave,
}: SavedMealFormFooterProps) {
  return (
    <>
      <div className="mb-4 rounded-xl border border-slate-900/[0.06] bg-[#f6efe2]/60 px-3.5 py-2.5 tabular-nums">
        <Typography.Text className="!text-xs !text-[#475569]">
          Per serving:{" "}
          <strong className="text-[#0f172a]">{Math.round(perServing.calories)} kcal</strong> · P {perServing.protein_g}g · C{" "}
          {perServing.carbs_g}g · F {perServing.fat_g}g
        </Typography.Text>
      </div>
      <Flex justify="end" gap={8}>
        <Button onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="primary" htmlType="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </Flex>
      <UnsavedChangesModal
        open={leaveOpen}
        saving={submitting}
        onKeep={onKeep}
        onDiscard={onDiscard}
        onSave={onSave}
      />
    </>
  );
}
