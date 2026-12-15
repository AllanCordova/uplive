import { Modal, Typography } from "antd";
import type { PerformanceSettings } from "../domain/energy-balance";
import { PerformanceProfileForm } from "./performance-profile-form";

type BodyProfileModalProps = {
  open: boolean;
  settings: PerformanceSettings;
  busy: boolean;
  onClose: () => void;
  onSave: (values: { sex: PerformanceSettings["sex"]; age_years: number | null; height_cm: number | null }) => Promise<void>;
};

export function BodyProfileModal({ open, settings, busy, onClose, onSave }: BodyProfileModalProps) {
  return (
    <Modal open={open} title="Body profile" onCancel={onClose} footer={null} destroyOnHidden>
      <Typography.Paragraph type="secondary">
        Used only for basal calories. Weight comes from the nutrition weigh-in log.
      </Typography.Paragraph>
      <PerformanceProfileForm
        key={`${settings.sex}-${settings.age_years}-${settings.height_cm}-${open}`}
        settings={settings}
        busy={busy}
        onSave={onSave}
      />
    </Modal>
  );
}
