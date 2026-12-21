import { ArrowRightOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Button } from "antd";

type RoutineBuilderExtraProps = {
  step: number;
  draftCount: number;
  onNext: () => void;
  onOpenList: () => void;
};

export function RoutineBuilderExtra({ step, draftCount, onNext, onOpenList }: RoutineBuilderExtraProps) {
  if (step === 0) {
    return (
      <Button
        type="primary"
        icon={<ArrowRightOutlined />}
        aria-label="Next step"
        title="Next"
        htmlType="button"
        onClick={onNext}
      />
    );
  }
  return (
    <span className="lg:hidden">
      <Button size="small" icon={<UnorderedListOutlined />} htmlType="button" onClick={onOpenList}>
        In routine ({draftCount})
      </Button>
    </span>
  );
}
