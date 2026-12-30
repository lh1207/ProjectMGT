import type { MilestoneDto, MilestoneProgressDto } from "@pmgt/shared";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PlusIcon } from "../components/Icons";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Spinner,
  cx,
} from "../components/ui";
import { MilestoneProgressCard } from "../features/milestones/MilestoneProgressCard";
import {
  useCreateMilestone,
  useMilestoneProgressList,
  useMilestones,
} from "../features/milestones/api";
import { useSprints } from "../features/scrum/api";
import { formatMonthDay, pluralize } from "../lib/format";

export function MilestonesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const pid = projectId!;
  const milestones = useMilestones(pid);
  const sprints = useSprints(pid);
  const createMilestone = useCreateMilestone(pid);

  const ids = milestones.data?.map((m) => m.id) ?? [];
  const progressResults = useMilestoneProgressList(ids);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date(Date.now() + 28 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [selectedSprintIds, setSelectedSprintIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedSprintIds([]);
    setName("");
    setDescription("");
    setShowForm(false);
  }, [pid]);

  const progressById = new Map(
    progressResults
      .map((r) => r.data)
      .filter((d): d is NonNullable<typeof d> => !!d)
      .map((d) => [d.milestoneId, d]),
  );

  const list = milestones.data ?? [];
  const atRiskCount = list.filter((m) => progressById.get(m.id)?.atRisk).length;

  const toggleSprint = (id: string) => {
    setSelectedSprintIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Milestones
          </h1>
          {!milestones.isLoading && !milestones.isError && (
            <p className="mt-1 text-sm text-ink-secondary">
              {pluralize(list.length, "milestone")}
              {atRiskCount > 0 && (
                <span className="text-rust"> · {atRiskCount} at risk</span>
              )}
            </p>
          )}
        </div>

        <Button
          variant={showForm ? "ghost" : "primary"}
          onClick={() => setShowForm((v) => !v)}
        >
          {showForm ? (
            "Cancel"
          ) : (
            <>
              <PlusIcon size={15} />
              <span>New milestone</span>
            </>
          )}
        </Button>
      </header>

      {showForm && (
        <Card className="mt-5 p-5">
          <h2 className="text-sm font-semibold text-ink">
            Create a milestone
          </h2>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-[1fr_180px]"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!name.trim() || !targetDate) return;
              const validSprintIds = new Set(
                sprints.data?.map((s) => s.id) ?? [],
              );
              const scopedSprintIds = selectedSprintIds.filter((id) =>
                validSprintIds.has(id),
              );
              try {
                await createMilestone.mutateAsync({
                  name: name.trim(),
                  description: description.trim() || undefined,
                  targetDate: new Date(`${targetDate}T00:00:00.000Z`).toISOString(),
                  sprintIds:
                    scopedSprintIds.length > 0 ? scopedSprintIds : undefined,
                });
                setName("");
                setDescription("");
                setSelectedSprintIds([]);
                setShowForm(false);
              } catch {
                /* surfaced via createMilestone.isError */
              }
            }}
          >
            <Field id="ms-name" label="Milestone name">
              <Input
                id="ms-name"
                placeholder="v1.1 Production Hardening"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field id="ms-target" label="Target date">
              <Input
                id="ms-target"
                type="date"
                className="font-mono text-xs"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                required
              />
            </Field>
            <div className="sm:col-span-2">
              <Field id="ms-desc" label="Description" hint="Optional">
                <Input
                  id="ms-desc"
                  placeholder="Release criteria or target scope"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>
            </div>
            {sprints.data && sprints.data.length > 0 && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-medium text-ink">
                  Link sprints
                </p>
                <div className="flex flex-wrap gap-2">
                  {sprints.data.map((s) => {
                    const checked = selectedSprintIds.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        className={cx(
                          "inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs transition-colors",
                          checked
                            ? "border-pine bg-pine-soft text-pine"
                            : "border-hairline-strong bg-surface text-ink-secondary hover:border-ink/40",
                        )}
                      >
                        <input
                          type="checkbox"
                          className="accent-pine"
                          checked={checked}
                          onChange={() => toggleSprint(s.id)}
                        />
                        <span>{s.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button
                type="button"
                variant="subtle"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMilestone.isPending}>
                {createMilestone.isPending ? "Creating…" : "Create milestone"}
              </Button>
            </div>
          </form>
          {createMilestone.isError && (
            <div className="mt-3">
              <ErrorNote message="Could not create milestone. Verify the target date and try again." />
            </div>
          )}
        </Card>
      )}

      {milestones.isLoading ? (
        <div className="mt-6">
          <Spinner label="Loading milestones…" />
        </div>
      ) : milestones.isError ? (
        <div className="mt-6">
          <ErrorNote message="Could not load milestones." />
        </div>
      ) : list.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No milestones scheduled"
            detail="Group sprints under a milestone target date to monitor delivery progress and schedule risk."
            action={
              !showForm ? (
                <Button onClick={() => setShowForm(true)}>
                  <PlusIcon size={15} />
                  <span>New milestone</span>
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-6">
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">
                Delivery schedule
              </h2>
              <span className="text-xs text-ink-muted">
                Shaded portion indicates completed scope
              </span>
            </div>
            <ScheduleTimeline milestones={list} progressById={progressById} />
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {list.map((m) => (
              <MilestoneProgressCard
                key={m.id}
                milestone={m}
                progress={progressById.get(m.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Horizontal schedule bar view with real date ticks, progress fill inside each
// scheduled span, and a vertical Today marker when within range.
function ScheduleTimeline({
  milestones,
  progressById,
}: {
  milestones: MilestoneDto[];
  progressById: Map<string, MilestoneProgressDto>;
}) {
  const now = Date.now();
  const rawDates = milestones.flatMap((m) => [
    new Date(m.startDate ?? m.createdAt).getTime(),
    new Date(m.targetDate).getTime(),
  ]);
  const min = Math.min(...rawDates);
  const max = Math.max(...rawDates);
  const span = Math.max(max - min, 24 * 60 * 60 * 1000);
  const mid = min + span / 2;

  const todayPct = ((now - min) / span) * 100;
  const showToday = todayPct >= 0 && todayPct <= 100;

  return (
    <div>
      {/* Axis header */}
      <div className="mb-2 grid grid-cols-[150px_1fr_76px] items-center gap-3 font-mono text-[11px] tabular-nums text-ink-muted">
        <span />
        <div className="flex items-center justify-between">
          <span>{formatMonthDay(min)}</span>
          <span>{formatMonthDay(mid)}</span>
          <span>{formatMonthDay(max)}</span>
        </div>
        <span className="text-right">Target</span>
      </div>

      {/* Bars */}
      <div className="relative flex flex-col gap-2.5 border-t border-hairline pt-3">
        {milestones.map((m) => {
          const start = new Date(m.startDate ?? m.createdAt).getTime();
          const end = new Date(m.targetDate).getTime();
          const left = Math.max(0, ((start - min) / span) * 100);
          const width = Math.max(((end - start) / span) * 100, 5);
          const progress = progressById.get(m.id);
          const percent = progress?.percent ?? 0;
          const atRisk = progress?.atRisk ?? false;

          return (
            <div
              key={m.id}
              className="grid grid-cols-[150px_1fr_76px] items-center gap-3"
            >
              <span className="truncate text-xs font-medium text-ink">
                {m.name}
              </span>
              <div className="relative h-5 rounded bg-canvas">
                {showToday && (
                  <div
                    className="pointer-events-none absolute inset-y-0 z-10 w-px bg-ink/40"
                    style={{ left: `${todayPct}%` }}
                    title="Today"
                  />
                )}
                <div
                  className={cx(
                    "absolute inset-y-0.5 overflow-hidden rounded",
                    atRisk ? "bg-rust-soft border border-rust-border" : "bg-pine-soft border border-pine-border",
                  )}
                  style={{
                    left: `${left}%`,
                    width: `${Math.min(width, 100 - left)}%`,
                  }}
                  title={`${m.name}: ${percent}% complete`}
                >
                  <div
                    className={cx(
                      "h-full",
                      atRisk ? "bg-rust/80" : "bg-pine/85",
                    )}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
              <span className="text-right font-mono text-xs tabular-nums text-ink-muted">
                {formatMonthDay(end)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
