import {
  IssuePriority,
  IssueStatus,
  IssueType,
  SprintStatus,
} from "@pmgt/shared";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { PlusIcon } from "../components/Icons";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Select,
  Spinner,
  StatusTag,
  cx,
  type Tone,
} from "../components/ui";
import {
  useAssignIssueToSprint,
  useCreateIssue,
  useCreateSprint,
  useIssues,
  useSprintLifecycle,
  useSprints,
  useVelocity,
} from "../features/scrum/api";
import {
  ISSUE_PRIORITY_LABEL,
  ISSUE_STATUS_LABEL,
  ISSUE_TYPE_LABEL,
  SPRINT_STATUS_LABEL,
  pluralize,
} from "../lib/format";

function sprintTone(status: SprintStatus): Tone {
  if (status === SprintStatus.ACTIVE) return "pine";
  if (status === SprintStatus.PLANNED) return "cobalt";
  return "neutral";
}

function statusTone(status: IssueStatus): Tone {
  if (status === IssueStatus.DONE) return "pine";
  if (status === IssueStatus.IN_PROGRESS) return "cobalt";
  if (status === IssueStatus.IN_REVIEW) return "ochre";
  return "neutral";
}

export function BacklogPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const pid = projectId!;
  const issues = useIssues(pid);
  const sprints = useSprints(pid);
  const velocity = useVelocity(pid);
  const createIssue = useCreateIssue(pid);
  const createSprint = useCreateSprint(pid);
  const assignToSprint = useAssignIssueToSprint(pid);
  const { start, complete } = useSprintLifecycle(pid);

  const [scope, setScope] = useState<"backlog" | "all">("backlog");
  const [title, setTitle] = useState("");
  const [issueType, setIssueType] = useState<IssueType>(IssueType.TASK);
  const [priority, setPriority] = useState<IssuePriority>(IssuePriority.MEDIUM);
  const [points, setPoints] = useState("");

  const [showSprintForm, setShowSprintForm] = useState(false);
  const [sprintName, setSprintName] = useState("");
  const [sprintGoal, setSprintGoal] = useState("");

  const allIssues = issues.data ?? [];
  const backlog = allIssues.filter((i) => i.status === IssueStatus.BACKLOG);
  const visibleIssues = scope === "backlog" ? backlog : allIssues;

  const targetSprint =
    sprints.data?.find((s) => s.status === SprintStatus.ACTIVE) ??
    sprints.data?.find((s) => s.status === SprintStatus.PLANNED);

  const maxVelocityPoints = Math.max(
    ...(velocity.data?.sprints.map((s) =>
      Math.max(s.committedPoints, s.completedPoints),
    ) ?? [1]),
    1,
  );

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Backlog
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {pluralize(backlog.length, "unscheduled issue")} ·{" "}
            {pluralize(allIssues.length, "total issue")}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Issue list scope"
          className="inline-flex rounded-md border border-hairline bg-[#ECE8DF] p-0.5"
        >
          {(
            [
              { id: "backlog", label: `Backlog (${backlog.length})` },
              { id: "all", label: `All issues (${allIssues.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={scope === tab.id}
              onClick={() => setScope(tab.id)}
              className={cx(
                "rounded px-3 py-1 text-xs font-medium transition-colors",
                scope === tab.id
                  ? "bg-surface text-ink shadow-card"
                  : "text-ink-secondary hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Left column: quick-add bar + hairline-divided issue ledger */}
        <section className="min-w-0">
          <form
            className="flex flex-wrap items-center gap-2 rounded-[10px] border border-hairline bg-surface p-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (!title.trim()) return;
              createIssue.mutate({
                title: title.trim(),
                type: issueType,
                priority,
                storyPoints: points ? Number(points) : undefined,
              });
              setTitle("");
              setPoints("");
            }}
          >
            <label htmlFor="quick-issue-title" className="sr-only">
              New issue title
            </label>
            <Input
              id="quick-issue-title"
              className="min-w-[200px] flex-1 border-transparent bg-transparent hover:border-hairline focus:bg-surface"
              placeholder="Add an issue to the backlog…"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <label className="sr-only" htmlFor="quick-issue-type">
              Type
            </label>
            <Select
              id="quick-issue-type"
              aria-label="Issue type"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as IssueType)}
            >
              {Object.values(IssueType).map((t) => (
                <option key={t} value={t}>
                  {ISSUE_TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
            <label className="sr-only" htmlFor="quick-issue-priority">
              Priority
            </label>
            <Select
              id="quick-issue-priority"
              aria-label="Issue priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as IssuePriority)}
            >
              {Object.values(IssuePriority).map((p) => (
                <option key={p} value={p}>
                  {ISSUE_PRIORITY_LABEL[p]}
                </option>
              ))}
            </Select>
            <label className="sr-only" htmlFor="quick-issue-points">
              Story points
            </label>
            <Input
              id="quick-issue-points"
              className="w-[74px] font-mono tabular-nums"
              type="number"
              min={0}
              max={100}
              placeholder="Pts"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
            <Button type="submit" disabled={createIssue.isPending}>
              {createIssue.isPending ? "Adding…" : "Add issue"}
            </Button>
          </form>

          {createIssue.isError && (
            <div className="mt-3">
              <ErrorNote message="Could not create issue. Check your input and try again." />
            </div>
          )}

          <div className="mt-5">
            {issues.isLoading ? (
              <Spinner label="Loading issues…" />
            ) : issues.isError ? (
              <ErrorNote message="Could not load project issues." />
            ) : visibleIssues.length === 0 ? (
              <EmptyState
                title={
                  scope === "backlog"
                    ? "Backlog is clear"
                    : "No issues in this project"
                }
                detail={
                  scope === "backlog"
                    ? "Every issue is already scheduled in a sprint, or add a new item above."
                    : "Add your first issue above to begin planning."
                }
              />
            ) : (
              <div className="overflow-hidden rounded-[10px] border border-hairline bg-surface">
                <ul className="divide-y divide-hairline">
                  {visibleIssues.map((issue) => (
                    <li
                      key={issue.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F7F5EF]"
                    >
                      <div className="flex min-w-0 flex-1 items-baseline gap-3">
                        <span className="w-[72px] shrink-0 font-mono text-xs font-medium text-ink-muted">
                          {issue.key}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                          {issue.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-ink-muted">
                          {ISSUE_TYPE_LABEL[issue.type]}
                        </span>
                        <span
                          className={cx(
                            issue.priority === IssuePriority.CRITICAL
                              ? "font-semibold text-rust"
                              : issue.priority === IssuePriority.HIGH
                                ? "font-medium text-ochre"
                                : "text-ink-secondary",
                          )}
                        >
                          {ISSUE_PRIORITY_LABEL[issue.priority]}
                        </span>

                        {scope === "all" && (
                          <StatusTag tone={statusTone(issue.status)}>
                            {ISSUE_STATUS_LABEL[issue.status]}
                          </StatusTag>
                        )}

                        <span className="w-12 text-right font-mono tabular-nums text-ink-secondary">
                          {issue.storyPoints != null
                            ? `${issue.storyPoints} pts`
                            : "—"}
                        </span>

                        {issue.status === IssueStatus.BACKLOG &&
                          targetSprint && (
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={assignToSprint.isPending}
                              onClick={() =>
                                assignToSprint.mutate({
                                  id: issue.id,
                                  sprintId: targetSprint.id,
                                  status: IssueStatus.TODO,
                                })
                              }
                              title={`Move to ${targetSprint.name}`}
                            >
                              Send to sprint
                            </Button>
                          )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Right column: Sprint schedule & velocity ledger */}
        <aside className="flex flex-col gap-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Sprints</h2>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => setShowSprintForm((v) => !v)}
              >
                {showSprintForm ? (
                  "Cancel"
                ) : (
                  <>
                    <PlusIcon size={13} />
                    <span>New sprint</span>
                  </>
                )}
              </Button>
            </div>

            {showSprintForm && (
              <Card className="mb-3 p-3.5">
                <form
                  className="flex flex-col gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!sprintName.trim()) return;
                    createSprint.mutate({
                      name: sprintName.trim(),
                      goal: sprintGoal.trim() || undefined,
                    });
                    setSprintName("");
                    setSprintGoal("");
                    setShowSprintForm(false);
                  }}
                >
                  <Field id="sprint-name" label="Sprint name">
                    <Input
                      id="sprint-name"
                      placeholder="Sprint 2 — Hardening"
                      value={sprintName}
                      onChange={(e) => setSprintName(e.target.value)}
                      required
                    />
                  </Field>
                  <Field id="sprint-goal" label="Goal" hint="Optional">
                    <Input
                      id="sprint-goal"
                      placeholder="Primary outcome for this sprint"
                      value={sprintGoal}
                      onChange={(e) => setSprintGoal(e.target.value)}
                    />
                  </Field>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={createSprint.isPending}
                  >
                    {createSprint.isPending ? "Creating…" : "Create sprint"}
                  </Button>
                </form>
              </Card>
            )}

            <Card className="overflow-hidden">
              {sprints.data && sprints.data.length > 0 ? (
                <ul className="divide-y divide-hairline">
                  {sprints.data.map((s) => {
                    const pct =
                      s.committedPoints > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (s.completedPoints / s.committedPoints) * 100,
                            ),
                          )
                        : 0;
                    return (
                      <li key={s.id} className="p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-medium text-ink">
                            {s.name}
                          </span>
                          <StatusTag tone={sprintTone(s.status)}>
                            {SPRINT_STATUS_LABEL[s.status]}
                          </StatusTag>
                        </div>
                        {s.goal && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            {s.goal}
                          </p>
                        )}
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-recessed">
                            <div
                              className="h-full bg-pine"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs tabular-nums text-ink-muted">
                            {s.completedPoints}/{s.committedPoints} pts
                          </span>
                        </div>
                        {s.status === SprintStatus.PLANNED && (
                          <div className="mt-2.5">
                            <Button
                              variant="accent"
                              size="sm"
                              disabled={start.isPending}
                              onClick={() => start.mutate(s.id)}
                            >
                              Start sprint
                            </Button>
                          </div>
                        )}
                        {s.status === SprintStatus.ACTIVE && (
                          <div className="mt-2.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={complete.isPending}
                              onClick={() => complete.mutate(s.id)}
                            >
                              Complete sprint
                            </Button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="p-4 text-sm text-ink-secondary">
                  No sprints planned yet.
                </p>
              )}
            </Card>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-ink">Velocity</h2>
            <Card className="p-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-medium tabular-nums tracking-tight text-ink">
                  {velocity.data?.averageVelocity ?? 0}
                </p>
                <span className="text-xs text-ink-muted">
                  avg pts / sprint
                </span>
              </div>

              {velocity.data && velocity.data.sprints.length > 0 ? (
                <div className="mt-4 flex flex-col gap-2.5 border-t border-hairline pt-3.5">
                  {velocity.data.sprints.map((pt) => {
                    const committedW = Math.round(
                      (pt.committedPoints / maxVelocityPoints) * 100,
                    );
                    const completedW = Math.round(
                      (pt.completedPoints / maxVelocityPoints) * 100,
                    );
                    return (
                      <div key={pt.sprintId} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="truncate text-ink-secondary">
                            {pt.sprintName}
                          </span>
                          <span className="font-mono tabular-nums text-ink-muted">
                            {pt.completedPoints}/{pt.committedPoints}
                          </span>
                        </div>
                        <div className="relative h-2 w-full rounded bg-canvas">
                          <div
                            className="absolute inset-y-0 left-0 rounded bg-recessed"
                            style={{ width: `${committedW}%` }}
                          />
                          <div
                            className="absolute inset-y-0 left-0 rounded bg-pine"
                            style={{ width: `${completedW}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2.5 border-t border-hairline pt-2.5 text-xs leading-relaxed text-ink-muted">
                  Complete a sprint to record historical delivery velocity.
                </p>
              )}
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
