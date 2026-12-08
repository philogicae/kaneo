import { useRef } from "react";

/**
 * dnd-kit re-measures every droppable when the `items` array identity
 * changes. Board filters, optimistic moves and previews rebuild the task
 * arrays on each render, which made SortableContext's layout effect set state
 * in a loop while a card was dragged. Keep the same array until the ids
 * actually change.
 */
export function useStableSortableItems(
  tasks: ReadonlyArray<{ id: string }>,
): string[] {
  const ids = tasks.map((task) => task.id);
  const key = ids.join("\u0000");
  const cache = useRef<{ key: string; ids: string[] }>({ key, ids });
  if (cache.current.key !== key) {
    cache.current = { key, ids };
  }
  return cache.current.ids;
}

/** Same cache for a list view that renders one SortableContext per column. */
export function useStableSortableItemsByColumn(
  columns: ReadonlyArray<{
    id: string;
    tasks: ReadonlyArray<{ id: string }>;
  }>,
): Map<string, string[]> {
  const key = columns
    .map(
      (column) =>
        `${column.id}:${column.tasks.map((task) => task.id).join("\u0000")}`,
    )
    .join("\u0001");
  const cache = useRef<{ key: string; byColumn: Map<string, string[]> }>({
    key,
    byColumn: new Map(
      columns.map((column) => [column.id, column.tasks.map((task) => task.id)]),
    ),
  });
  if (cache.current.key !== key) {
    cache.current = {
      key,
      byColumn: new Map(
        columns.map((column) => [
          column.id,
          column.tasks.map((task) => task.id),
        ]),
      ),
    };
  }
  return cache.current.byColumn;
}
