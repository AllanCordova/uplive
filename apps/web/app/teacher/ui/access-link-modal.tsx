import { Button, Input, Modal, Typography } from "antd";

type AccessLinkModalProps = {
  open: boolean;
  userName?: string;
  url?: string;
  onClose: () => void;
};

export function AccessLinkModal({ open, userName, url, onClose }: AccessLinkModalProps) {
  async function copyLink() {
    if (!url) return;
    await navigator.clipboard.writeText(url);
  }

  return (
    <Modal
      title={userName ? `Access link for ${userName}` : "Access link"}
      open={open}
      onCancel={onClose}
      centered
      footer={[
        <Button key="copy" type="primary" onClick={() => void copyLink()} disabled={!url}>
          Copy link
        </Button>,
      ]}
    >
      <Typography.Paragraph>
        Anyone who opens this link stays signed in on that browser until they sign out.
      </Typography.Paragraph>
      <Input readOnly value={url} />
    </Modal>
  );
}
