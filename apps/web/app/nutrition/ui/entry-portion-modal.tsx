import { Alert, Button, Flex, InputNumber, Modal, Tag, Typography } from "antd";
import { useEffect, useRef, useState } from "react";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import {
  MEAL_SLOT_LABELS,
  portionPresetsForUnit,
  scaleEntryPreview,
  type MealEntry,
} from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type EntryPortionModalProps = {
  entry: MealEntry | null;
  onClose: () => void;
  onSave: (entry: MealEntry, quantity: number) => Promise<void>;
};

function EntryPortionModalBody({
  entry,
  onClose,
  onSave,
  onBindLeave,
}: {
  entry: MealEntry;
  onClose: () => void;
  onSave: (entry: MealEntry, quantity: number) => Promise<void>;
  onBindLeave: (requestLeave: (leave: () => void) => void) => void;
}) {
  const [quantity, setQuantity] = useState<number>(entry.quantity);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const leave = useUnsavedChanges();

  useEffect(() => {
    onBindLeave(leave.requestLeave);
  }, [leave.requestLeave, onBindLeave]);

  const preview = scaleEntryPreview(entry, quantity);
  const presets = portionPresetsForUnit(entry.unit);

  function changeQuantity(next: number) {
    leave.touch();
    setQuantity(next);
  }

  async function handleSave() {
    if (quantity <= 0) {
      setError("Portion must be greater than 0");
      throw new Error("Portion must be greater than 0");
    }
    setSaving(true);
    setError(null);
    try {
      leave.markClean();
      await onSave(entry, quantity);
      onClose();
    } catch (err) {
      leave.touch();
      setError(err instanceof Error ? err.message : "Could not update portion");
      throw err;
    } finally {
      setSaving(false);
    }
  }

  return (
    <Flex vertical gap={16}>
      <div className="flex items-center gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3">
        {entry.image_url ? <FoodThumbnail src={entry.image_url} alt={entry.name} size={46} /> : null}
        <div className="min-w-0">
          <Typography.Text strong className="!block truncate !text-sm !text-[#0f172a]">
            {entry.name}
          </Typography.Text>
          <Flex align="center" gap={6} wrap className="mt-0.5">
            <Tag color="blue" className="!m-0 !text-[11px]">
              {MEAL_SLOT_LABELS[entry.meal_slot]}
            </Tag>
            <Typography.Text type="secondary" className="!text-xs tabular-nums">
              Logged: {entry.quantity} {entry.unit}
            </Typography.Text>
          </Flex>
        </div>
      </div>

      {error ? <Alert type="error" showIcon message={error} /> : null}

      <Flex vertical gap={8}>
        <Typography.Text type="secondary" className="!text-xs !font-medium">
          Portion
        </Typography.Text>
        <Flex align="center" gap={8} wrap>
          <InputNumber
            min={0.1}
            step={entry.unit === "g" || entry.unit === "ml" ? 10 : 0.5}
            value={quantity}
            suffix={<span className="text-xs font-medium text-[#64748b]">{entry.unit}</span>}
            className="!w-32"
            aria-label="Portion quantity"
            onChange={(value) => changeQuantity(Number(value) || 0)}
          />
          {presets.map((preset) => (
            <Button key={preset} type={quantity === preset ? "primary" : "default"} onClick={() => changeQuantity(preset)}>
              {preset} {entry.unit}
            </Button>
          ))}
        </Flex>
      </Flex>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3 text-center tabular-nums sm:grid-cols-4">
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">Calories</Typography.Text>
          <Typography.Text strong className="!text-sm !font-bold !text-[#0f172a]">{Math.round(preview.calories)} kcal</Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">Protein</Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">{preview.protein_g}g</Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">Carbs</Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">{preview.carbs_g}g</Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">Fat</Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">{preview.fat_g}g</Typography.Text>
        </div>
      </div>

      <Typography.Text type="secondary" className="!text-xs">
        To edit nutrition facts per serving, use the Food library.
      </Typography.Text>

      <Flex justify="end" gap={8}>
        <Button onClick={() => leave.requestLeave(onClose)} disabled={saving}>
          Cancel
        </Button>
        <Button type="primary" loading={saving} disabled={quantity <= 0} onClick={() => void handleSave().catch(() => undefined)}>
          Save portion
        </Button>
      </Flex>
      <UnsavedChangesModal
        open={leave.open}
        saving={saving}
        onKeep={leave.keepEditing}
        onDiscard={leave.discard}
        onSave={() => void leave.saveAndLeave(handleSave)}
      />
    </Flex>
  );
}

export function EntryPortionModal({ entry, onClose, onSave }: EntryPortionModalProps) {
  const leaveEntry = useRef<(leave: () => void) => void>((leave) => leave());

  return (
    <Modal
      title="Edit portion"
      open={entry !== null}
      onCancel={() => leaveEntry.current(onClose)}
      footer={null}
      destroyOnHidden
      centered
      width={480}
    >
      {entry ? (
        <EntryPortionModalBody
          key={entry.id}
          entry={entry}
          onClose={onClose}
          onSave={onSave}
          onBindLeave={(requestLeave) => {
            leaveEntry.current = requestLeave;
          }}
        />
      ) : null}
    </Modal>
  );
}
