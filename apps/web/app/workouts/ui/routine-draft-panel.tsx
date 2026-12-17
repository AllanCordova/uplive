import { Card, Drawer, Tag } from "antd";
import type { ExerciseDraft } from "./routine-draft";
import { RoutineDraftList } from "./routine-draft-list";

type RoutineDraftPanelProps = {
  drafts: ExerciseDraft[];
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenExercise: (exerciseId: number) => void;
  onChange: (drafts: ExerciseDraft[]) => void;
};

export function RoutineDraftPanel({
  drafts,
  drawerOpen,
  onCloseDrawer,
  onOpenExercise,
  onChange,
}: RoutineDraftPanelProps) {
  return (
    <>
      <div className="hidden lg:block">
        <Card
          title="In this routine"
          extra={<Tag color={drafts.length > 0 ? "blue" : "default"}>{drafts.length}</Tag>}
          className="shadow-sm"
        >
          <RoutineDraftList
            drafts={drafts}
            onOpen={onOpenExercise}
            onChange={onChange}
          />
        </Card>
      </div>

      <Drawer
        title={`In this routine (${drafts.length})`}
        placement="bottom"
        size="70%"
        open={drawerOpen}
        onClose={onCloseDrawer}
      >
        <RoutineDraftList
          drafts={drafts}
          onOpen={(exerciseId) => {
            onCloseDrawer();
            onOpenExercise(exerciseId);
          }}
          onChange={onChange}
        />
      </Drawer>
    </>
  );
}
