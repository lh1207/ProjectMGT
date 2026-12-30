import {
  IssueStatus,
  SprintStatus,
  type SprintDto,
} from "@pmgt/shared";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Button,
  EmptyState,
  ErrorNote,
  Select,
  Spinner,
  StatusTag,
  type Tone,
} from "../components/ui";
import { BoardView } from "../features/scrum/BoardView";
import {
  useBoard,
  useMoveIssue,
  useSprintLifecycle,
  useSprints,
} from "../features/scrum/api";
import { SPRINT_STATUS_LABEL } from "../lib/format";

function sprintTone(status: SprintStatus): Tone {
  if (status === SprintStatus.ACTIVE) return "pine";
  if (status === SprintStatus.COMPLETED) return "neutral";
  return "cobalt";
}

function defaultSprint(sprints: SprintDto[]): SprintDto | undefined {
  return (
    sprints.find((s) => s.status === SprintStatus.ACTIVE) ??
    sprints.find((s) => s.status === SprintStatus.PLANNED) ??
    sprints[0]
  );
}

export function BoardPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const pid = projectId!;
  const sprintsQuery = useSprints(pid);
  const move = useMoveIssue(pid);
  const { start, complete } = useSprintLifecycle(pid);

  const sprints = sprintsQuery.data ?? [];
  const [selectedSprintId, setSelectedSprintId] = useState<string | undefined>();

  useEffect(() => {
    setSelectedSprintId(undefined);
  }, [pid]);

  const activeSprint =
    sprints.find((s) => s.id === selectedSprintId) ?? defaultSprint(sprints);

  const board = useBoard(activeSprint?.id);

  if (sprintsQuery.isLoading) return <Spinner label="Loading sprint board…" />;
  if (sprintsQuery.isError) {
    return <ErrorNote message="Could not load sprints for this project." />;
  }

  if (!activeSprint) {
    return (
      <div className="mx-auto max-w-2xl pt-8">
        <EmptyState
          title="No sprints created yet"
          detail="Create and start a sprint from the backlog to organize work on this board."
          action={
            <Link
              to={`/projects/${pid}/backlog`}
              className="inline-flex h-9 items-center rounded-md bg-ink px-3.5 text-sm font-medium text-surface hover:bg-[#2C2C28]"
            >
              Go to backlog
            </Link>
          }
        />
      </div>
    );
  }

  const allBoardIssues = board.data?.columns.flatMap((c) => c.issues) ?? [];
  const donePoints =
    board.data?.columns
      .find((c) => c.status === IssueStatus.DONE)
      ?.issues.reduce((sum, i) => sum + (i.storyPoints ?? 0), 0) ?? 0;
  const totalPoints = allBoardIssues.reduce(
    (sum, i) => sum + (i.storyPoints ?? 0),
    0,
  );
  const completionPct =
    totalPoints > 0 ? Math.round((donePoints / totalPoints) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {activeSprint.name}
            </h1>
            <StatusTag tone={sprintTone(activeSprint.status)}>
              {SPRINT_STATUS_LABEL[activeSprint.status]}
            </StatusTag>
          </div>
          {activeSprint.goal && (
            <p className="mt-1 text-sm text-ink-secondary">
              {activeSprint.goal}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalPoints > 0 && (
            <div className="flex items-center gap-2.5 rounded-md border border-hairline bg-surface px-3 py-1.5">
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-recessed">
                <div
                  className="h-full bg-pine transition-[width] duration-200"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-ink-secondary">
                {donePoints}/{totalPoints} pts
              </span>
            </div>
          )}

          {sprints.length > 1 && (
            <label>
              <span className="sr-only">Select sprint</span>
              <Select
                aria-label="Select sprint"
                value={activeSprint.id}
                onChange={(e) => setSelectedSprintId(e.target.value)}
              >
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({SPRINT_STATUS_LABEL[s.status]})
                  </option>
                ))}
              </Select>
            </label>
          )}

          {activeSprint.status === SprintStatus.PLANNED && (
            <Button
              variant="accent"
              disabled={start.isPending}
              onClick={() => start.mutate(activeSprint.id)}
            >
              {start.isPending ? "Starting…" : "Start sprint"}
            </Button>
          )}
          {activeSprint.status === SprintStatus.ACTIVE && (
            <Button
              variant="ghost"
              disabled={complete.isPending}
              onClick={() => complete.mutate(activeSprint.id)}
            >
              {complete.isPending ? "Completing…" : "Complete sprint"}
            </Button>
          )}
        </div>
      </header>

      {board.isLoading && <Spinner label="Loading board…" />}
      {board.isError && <ErrorNote message="Could not load sprint board." />}
      {board.data && (
        <BoardView
          columns={board.data.columns}
          onMove={(issueId: string, status: IssueStatus) =>
            move.mutate({ id: issueId, status })
          }
        />
      )}
    </div>
  );
}
