import {
  IssueStatus,
  type MilestoneDto,
  type MilestoneProgressDto,
} from "@pmgt/shared";
import { StatusTag, cx } from "../../components/ui";
import { MILESTONE_STATUS_LABEL, formatShortDate } from "../../lib/format";

export interface MilestoneProgressCardProps {
  milestone: MilestoneDto;
  progress?: MilestoneProgressDto;
}

// Presentational: renders a milestone's progress bar, point totals, and at-risk
// flag. No data fetching — values are passed in.
export function MilestoneProgressCard({
  milestone,
  progress,
}: MilestoneProgressCardProps) {
  const percent = progress?.percent ?? 0;
  const atRisk = progress?.atRisk ?? false;

  const daysRemaining = Math.ceil(
    (new Date(milestone.targetDate).getTime() - Date.now()) /
      (1000 * 60 * 60 * 24),
  );
  const dueLabel =
    daysRemaining < 0
      ? `${Math.abs(daysRemaining)}d overdue`
      : daysRemaining === 0
        ? "Due today"
        : `${daysRemaining}d left`;

  return (
    <article
      data-testid={`milestone-${milestone.id}`}
      className="flex flex-col justify-between rounded-[10px] border border-hairline bg-surface p-5"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {milestone.name}
            </h3>
            {milestone.description && (
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {milestone.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {atRisk ? (
              <StatusTag data-testid="at-risk" tone="rust">
                At risk
              </StatusTag>
            ) : (
              <StatusTag
                tone={milestone.status === "COMPLETED" ? "pine" : "neutral"}
              >
                {MILESTONE_STATUS_LABEL[milestone.status]}
              </StatusTag>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          <span className="font-mono tabular-nums">
            Target {formatShortDate(milestone.targetDate)}
          </span>
          <span
            className={cx(
              "font-mono tabular-nums",
              daysRemaining < 0 ? "font-medium text-rust" : "text-ink-secondary",
            )}
          >
            {dueLabel}
          </span>
        </div>
      </div>

      <div className="mt-5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-recessed">
          <div
            data-testid="progress-bar"
            className={cx(
              "h-full transition-[width] duration-200",
              atRisk ? "bg-rust" : "bg-pine",
            )}
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2 text-xs">
          <span className="font-mono font-medium tabular-nums text-ink">
            {percent}% complete
          </span>
          {progress && (
            <span className="font-mono tabular-nums text-ink-secondary">
              {progress.done}/{progress.total} issues · {progress.points.done}/
              {progress.points.committed} pts
            </span>
          )}
        </div>

        {progress && progress.total > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-hairline pt-2.5 text-xs text-ink-muted">
            <span className="tabular-nums">
              To do {progress.byStatus[IssueStatus.TODO]}
            </span>
            <span className="tabular-nums">
              In progress {progress.byStatus[IssueStatus.IN_PROGRESS]}
            </span>
            <span className="tabular-nums">
              In review {progress.byStatus[IssueStatus.IN_REVIEW]}
            </span>
            <span className="tabular-nums text-pine">
              Done {progress.byStatus[IssueStatus.DONE]}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
