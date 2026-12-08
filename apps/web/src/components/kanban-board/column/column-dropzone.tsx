import {
  SortableContext,
  type SortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useStableSortableItems } from "@/lib/use-stable-sortable-items";
import type { ProjectWithTasks } from "@/types/project";
import TaskCard from "../task-card";

const keepOrder: SortingStrategy = () => null;

type ColumnDropzoneProps = {
  column: ProjectWithTasks["columns"][number];
  disableDragDrop?: boolean;
  disableSorting?: boolean;
};

export function ColumnDropzone({
  column,
  disableDragDrop = false,
  disableSorting = false,
}: ColumnDropzoneProps) {
  const items = useStableSortableItems(column.tasks);

  return (
    <SortableContext
      items={items}
      strategy={disableSorting ? keepOrder : verticalListSortingStrategy}
    >
      <div className="flex flex-col gap-2">
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            disableDragDrop={disableDragDrop}
            isFinalColumn={column.isFinal}
          />
        ))}
      </div>
    </SortableContext>
  );
}
