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
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
        {onBack ? <Button onClick={onBack} disabled={busy}>Back</Button> : null}
        <Button type="text" onClick={onDismiss} disabled={busy}>Not now</Button>
        {onSkip ? <Button type="link" onClick={onSkip} disabled={busy}>Skip this part</Button> : null}
      </div>
      {hideNext ? null : (
        <Button type="primary" size="large" className="!h-12 !px-6 w-full sm:w-auto" onClick={onNext} loading={busy}>
          {nextLabel}
        </Button>
      )}
    </div>
  );
}
