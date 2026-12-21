import { Modal } from "antd";
import { useRef } from "react";
import type { Food } from "../domain/nutrition";
import type { SavedMealInput } from "../domain/saved-meal";
import { SavedMealForm } from "./saved-meal-form";

type SaveMealTemplateModalProps = {
  draft: SavedMealInput | null;
  foods: Food[];
  onClose: () => void;
  onSubmit: (input: SavedMealInput) => Promise<void>;
};

export function SaveMealTemplateModal({ draft, foods, onClose, onSubmit }: SaveMealTemplateModalProps) {
  const leaveMeal = useRef<(leave: () => void) => void>((leave) => leave());

  return (
    <Modal
      title="Save meal as template"
      open={draft !== null}
      onCancel={() => leaveMeal.current(onClose)}
      footer={null}
      destroyOnHidden
      centered
      width={620}
    >
      {draft ? (
        <SavedMealForm
          foods={foods}
          initialDraft={draft}
          submitLabel="Save template"
          onCancel={onClose}
          onBindLeave={(requestLeave) => {
            leaveMeal.current = requestLeave;
          }}
          onSubmit={onSubmit}
        />
      ) : null}
    </Modal>
  );
}
