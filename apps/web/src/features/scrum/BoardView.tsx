import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  BOARD_COLUMNS,
  IssuePriority,
  IssueStatus,
  IssueType,
  type BoardColumnDto,
  type IssueDto,
} from "@pmgt/shared";
import { useState } from "react";
import { cx } from "../../components/ui";
import {
  ISSUE_PRIORITY_LABEL,
  ISSUE_STATUS_LABEL,
  ISSUE_TYPE_LABEL,
} from "../../lib/format";

const COLUMN_ACCENT: Record<IssueStatus, string> = {
  [IssueStatus.BACKLOG]: "bg-ink-muted",
  [IssueStatus.TODO]: "bg-board-todo",
  [IssueStatus.IN_PROGRESS]: "bg-board-progress",
  [IssueStatus.IN_REVIEW]: "bg-board-review",
  [IssueStatus.DONE]: "bg-board-done",
};

const PRIORITY_STYLE: Record<IssuePriority, string> = {
  [IssuePriority.LOW]: "text-ink-muted",
  [IssuePriority.MEDIUM]: "text-ink-secondary",
  [IssuePriority.HIGH]: "text-ochre font-medium",
  [IssuePriority.CRITICAL]: "text-rust font-semibold",
};

const TYPE_STYLE: Record<IssueType, string> = {
  [IssueType.STORY]: "text-pine",
  [IssueType.TASK]: "text-ink-muted",
  [IssueType.BUG]: "text-rust",
  [IssueType.EPIC]: "text-cobalt",
};

export interface BoardViewProps {
  columns: BoardColumnDto[];
  onMove: (issueId: string, status: IssueStatus) => void;
}

// Pure presentational Kanban. Receives columns + a move callback; owns no fetching.
export function BoardView({ columns, onMove }: BoardViewProps) {
  const [draggingIssue, setDraggingIssue] = useState<IssueDto | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const byStatus = new Map(columns.map((c) => [c.status, c.issues]));
  const allIssues = columns.flatMap((c) => c.issues);

  const onDragStart = (event: DragStartEvent) => {
    const found = allIssues.find((i) => i.id === String(event.active.id));
    setDraggingIssue(found ?? null);
  };

  const onDragEnd = (event: DragEndEvent) => {
    setDraggingIssue(null);
    const issueId = String(event.active.id);
    const target = event.over?.id
      ? (String(event.over.id) as IssueStatus)
      : null;
    const from = event.active.data.current?.status as IssueStatus | undefined;
    if (target && from && target !== from) {
      onMove(issueId, target);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDraggingIssue(null)}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {BOARD_COLUMNS.map((status) => (
          <Column
            key={status}
            status={status}
            issues={byStatus.get(status) ?? []}
            onMove={onMove}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={null}>
        {draggingIssue ? (
          <IssueCardSurface issue={draggingIssue} isOverlay />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  status,
  issues,
  onMove,
}: {
  status: IssueStatus;
  issues: IssueDto[];
  onMove: (issueId: string, status: IssueStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const points = issues.reduce((sum, item) => sum + (item.storyPoints ?? 0), 0);

  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${status}`}
      aria-label={ISSUE_STATUS_LABEL[status]}
      className={cx(
        "flex min-h-[22rem] flex-col rounded-[10px] border p-3 transition-colors duration-150",
        isOver
          ? "border-pine bg-pine-soft/45"
          : "border-hairline bg-[#ECE8DF]/70",
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            className={cx("h-2 w-2 rounded-[2px]", COLUMN_ACCENT[status])}
            aria-hidden="true"
          />
          <h2 className="text-[13px] font-semibold text-ink">
            {ISSUE_STATUS_LABEL[status]}
          </h2>
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            {issues.length}
          </span>
        </div>
        {points > 0 && (
          <span className="font-mono text-xs tabular-nums text-ink-muted">
            {points} pts
          </span>
        )}
      </header>

      <div className="flex flex-1 flex-col gap-2.5">
        {issues.map((issue) => (
          <DraggableIssueCard
            key={issue.id}
            issue={issue}
            onMove={onMove}
          />
        ))}
        {issues.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-hairline-strong/80 px-3 py-8 text-center text-xs text-ink-muted">
            Drop an issue here
          </div>
        )}
      </div>
    </section>
  );
}

function DraggableIssueCard({
  issue,
  onMove,
}: {
  issue: IssueDto;
  onMove: (issueId: string, status: IssueStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: issue.id, data: { status: issue.status } });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid={`issue-${issue.key}`}
      className={cx(
        "group touch-none",
        isDragging ? "opacity-35" : "opacity-100",
      )}
      {...listeners}
      {...attributes}
    >
      <IssueCardSurface issue={issue} onMove={onMove} />
    </div>
  );
}

function IssueCardSurface({
  issue,
  onMove,
  isOverlay = false,
}: {
  issue: IssueDto;
  onMove?: (issueId: string, status: IssueStatus) => void;
  isOverlay?: boolean;
}) {
  return (
    <div
      className={cx(
        "rounded-lg bg-surface p-3.5 transition-shadow duration-150",
        isOverlay
          ? "cursor-grabbing shadow-card-drag"
          : "cursor-grab shadow-card hover:shadow-card-hover",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium text-ink-muted">
          {issue.key}
        </span>
        <span
          className={cx(
            "text-xs font-medium",
            TYPE_STYLE[issue.type] ?? "text-ink-muted",
          )}
        >
          {ISSUE_TYPE_LABEL[issue.type] ?? issue.type}
        </span>
      </div>

      <p className="mt-2 text-sm font-medium leading-snug text-ink">
        {issue.title}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-hairline/70 pt-2.5 text-xs">
        <div className="flex items-center gap-3">
          <span
            className={cx(
              "text-xs",
              PRIORITY_STYLE[issue.priority] ?? "text-ink-secondary",
            )}
          >
            {ISSUE_PRIORITY_LABEL[issue.priority] ?? issue.priority}
          </span>
          {issue.storyPoints != null && (
            <span className="font-mono tabular-nums text-ink-secondary">
              {issue.storyPoints} pts
            </span>
          )}
        </div>

        {onMove && (
          <label
            className="opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <span className="sr-only">Move {issue.key} to column</span>
            <select
              aria-label={`Move ${issue.key}`}
              value={issue.status}
              onChange={(e) => onMove(issue.id, e.target.value as IssueStatus)}
              className="rounded border border-hairline-strong bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary hover:border-ink/40 hover:text-ink"
            >
              {BOARD_COLUMNS.map((col) => (
                <option key={col} value={col}>
                  {ISSUE_STATUS_LABEL[col]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}
