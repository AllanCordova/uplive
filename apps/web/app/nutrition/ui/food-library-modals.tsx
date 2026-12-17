import { Modal } from "antd";
import type { Food, FoodInput } from "../domain/nutrition";
import { FoodForm } from "./food-form";

type FoodLibraryModalsProps = {
  creating: boolean;
  editing: Food | null;
  onCreate: (input: FoodInput) => Promise<void>;
  onUpdate: (id: number, input: FoodInput) => Promise<void>;
  onDismissCreate: () => void;
  onDismissEdit: () => void;
  onRequestCloseCreate: () => void;
  onRequestCloseEdit: () => void;
  onBindLeave: (requestLeave: (leave: () => void) => void) => void;
};

export function FoodLibraryModals({
  creating,
  editing,
  onCreate,
  onUpdate,
  onDismissCreate,
  onDismissEdit,
  onRequestCloseCreate,
  onRequestCloseEdit,
  onBindLeave,
}: FoodLibraryModalsProps) {
  return (
    <>
      <Modal title="New food" open={creating} onCancel={onRequestCloseCreate} footer={null} destroyOnHidden centered>
        <FoodForm
          submitLabel="Save food"
          onCancel={onDismissCreate}
          onBindLeave={onBindLeave}
          onSubmit={async (input) => {
            await onCreate(input);
            onDismissCreate();
          }}
        />
      </Modal>
      <Modal title="Edit food" open={editing !== null} onCancel={onRequestCloseEdit} footer={null} destroyOnHidden centered>
        {editing ? (
          <FoodForm
            initial={editing}
            submitLabel="Save changes"
            onCancel={onDismissEdit}
            onBindLeave={onBindLeave}
            onSubmit={async (input) => {
              await onUpdate(editing.id, input);
              onDismissEdit();
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}
