import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import {
  useStableSortableItems,
  useStableSortableItemsByColumn,
} from "./use-stable-sortable-items";

describe("useStableSortableItems", () => {
  it("keeps the same array while the ids are unchanged", () => {
    const { result, rerender } = renderHook(
      ({ tasks }: { tasks: Array<{ id: string }> }) =>
        useStableSortableItems(tasks),
      { initialProps: { tasks: [{ id: "a" }, { id: "b" }] } },
    );
    const first = result.current;
    rerender({ tasks: [{ id: "a" }, { id: "b" }] });
    expect(result.current).toBe(first);
  });

  it("returns a new array when the ids change", () => {
    const { result, rerender } = renderHook(
      ({ tasks }: { tasks: Array<{ id: string }> }) =>
        useStableSortableItems(tasks),
      { initialProps: { tasks: [{ id: "a" }] } },
    );
    const first = result.current;
    rerender({ tasks: [{ id: "a" }, { id: "b" }] });
    expect(result.current).not.toBe(first);
    expect(result.current).toEqual(["a", "b"]);
  });
});

describe("useStableSortableItemsByColumn", () => {
  it("keeps one stable array per column until its ids change", () => {
    const { result, rerender } = renderHook(
      ({
        columns,
      }: {
        columns: Array<{ id: string; tasks: { id: string }[] }>;
      }) => useStableSortableItemsByColumn(columns),
      {
        initialProps: {
          columns: [
            { id: "todo", tasks: [{ id: "a" }] },
            { id: "done", tasks: [] },
          ],
        },
      },
    );
    const first = result.current.get("todo");
    rerender({
      columns: [
        { id: "todo", tasks: [{ id: "a" }] },
        { id: "done", tasks: [] },
      ],
    });
    expect(result.current.get("todo")).toBe(first);

    rerender({
      columns: [
        { id: "todo", tasks: [] },
        { id: "done", tasks: [{ id: "a" }] },
      ],
    });
    expect(result.current.get("todo")).toEqual([]);
    expect(result.current.get("done")).toEqual(["a"]);
  });
});
