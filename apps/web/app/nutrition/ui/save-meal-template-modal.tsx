import { Modal } from "antd";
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
  return (
    <Modal title="Save meal as template" open={draft !== null} onCancel={onClose} footer={null} destroyOnHidden centered width={620}>
      {draft ? (
        <SavedMealForm
          foods={foods}
          initialDraft={draft}
          submitLabel="Save template"
          onCancel={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </Modal>
  );
}
