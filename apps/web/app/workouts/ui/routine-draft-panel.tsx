import { Card, Drawer, Tag } from "antd";
import type { ExerciseDraft } from "./routine-draft";
import { RoutineDraftList } from "./routine-draft-list";

type RoutineDraftPanelProps = {
  drafts: ExerciseDraft[];
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenExercise: (exerciseId: number) => void;
  onRemove: (index: number) => void;
};

export function RoutineDraftPanel({
  drafts,
  drawerOpen,
  onCloseDrawer,
  onOpenExercise,
  onRemove,
}: RoutineDraftPanelProps) {
  return (
    <>
      <div className="hidden lg:block lg:h-full">
        <Card
          title="In this routine"
          extra={<Tag color={drafts.length > 0 ? "blue" : "default"}>{drafts.length}</Tag>}
          className="h-full shadow-sm"
        >
          <RoutineDraftList
            drafts={drafts}
            onOpen={onOpenExercise}
            onRemove={onRemove}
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
          onRemove={onRemove}
        />
      </Drawer>
    </>
  );
}
