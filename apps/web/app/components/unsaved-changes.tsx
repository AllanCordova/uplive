import { Button, Modal } from "antd";

type UnsavedChangesModalProps = {
  open: boolean;
  saving?: boolean;
  onKeep: () => void;
  onDiscard: () => void;
  onSave: () => void;
};

export function UnsavedChangesModal({ open, saving = false, onKeep, onDiscard, onSave }: UnsavedChangesModalProps) {
  return (
    <Modal
      title="Save changes?"
      open={open}
      onCancel={onKeep}
      mask={{ closable: false }}
      footer={[
        <Button key="discard" danger disabled={saving} onClick={onDiscard}>
          Don't save
        </Button>,
        <Button key="keep" disabled={saving} onClick={onKeep}>
          Keep editing
        </Button>,
        <Button key="save" type="primary" loading={saving} onClick={onSave}>
          Save
        </Button>,
      ]}
    >
      You have unsaved changes. Save them, discard them, or keep editing.
    </Modal>
  );
}
