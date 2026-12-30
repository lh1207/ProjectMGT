import {
  IssuePriority,
  IssueStatus,
  IssueType,
  MilestoneStatus,
  PullRequestStatus,
  SprintStatus,
} from "@pmgt/shared";

export const ISSUE_STATUS_LABEL: Record<IssueStatus, string> = {
  [IssueStatus.BACKLOG]: "Backlog",
  [IssueStatus.TODO]: "To do",
  [IssueStatus.IN_PROGRESS]: "In progress",
  [IssueStatus.IN_REVIEW]: "In review",
  [IssueStatus.DONE]: "Done",
};

export const ISSUE_PRIORITY_LABEL: Record<IssuePriority, string> = {
  [IssuePriority.LOW]: "Low",
  [IssuePriority.MEDIUM]: "Medium",
  [IssuePriority.HIGH]: "High",
  [IssuePriority.CRITICAL]: "Critical",
};

export const ISSUE_TYPE_LABEL: Record<IssueType, string> = {
  [IssueType.STORY]: "Story",
  [IssueType.TASK]: "Task",
  [IssueType.BUG]: "Bug",
  [IssueType.EPIC]: "Epic",
};

export const SPRINT_STATUS_LABEL: Record<SprintStatus, string> = {
  [SprintStatus.PLANNED]: "Planned",
  [SprintStatus.ACTIVE]: "Active",
  [SprintStatus.COMPLETED]: "Completed",
};

export const PR_STATUS_LABEL: Record<PullRequestStatus, string> = {
  [PullRequestStatus.OPEN]: "Open",
  [PullRequestStatus.MERGED]: "Merged",
  [PullRequestStatus.CLOSED]: "Closed",
};

export const MILESTONE_STATUS_LABEL: Record<MilestoneStatus, string> = {
  [MilestoneStatus.PLANNED]: "Planned",
  [MilestoneStatus.ACTIVE]: "Active",
  [MilestoneStatus.COMPLETED]: "Completed",
};

export function pluralize(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatMonthDay(iso: string | number): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
