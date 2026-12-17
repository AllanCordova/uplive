import { Button } from "antd";

type WizardFooterProps = {
  busy: boolean;
  hideNext?: boolean;
  nextLabel: string;
  onNext: () => void;
  onBack?: () => void;
  onSkip?: () => void;
  onDismiss: () => void;
};

export function WizardFooter({ busy, hideNext, nextLabel, onNext, onBack, onSkip, onDismiss }: WizardFooterProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
      {onBack ? <Button onClick={onBack} disabled={busy}>Back</Button> : <span />}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="text" onClick={onDismiss} disabled={busy}>Not now</Button>
        {onSkip ? <Button type="link" onClick={onSkip} disabled={busy}>Skip this part</Button> : null}
        {hideNext ? null : (
          <Button type="primary" size="large" className="!h-12 !px-6" onClick={onNext} loading={busy}>
            {nextLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
