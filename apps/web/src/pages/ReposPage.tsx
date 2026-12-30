import { IssueStatus, PullRequestStatus } from "@pmgt/shared";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CommitIcon,
  PlusIcon,
  PullRequestIcon,
} from "../components/Icons";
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
  useCommits,
  useCreateCommit,
  useCreatePull,
  useCreateRepo,
  useMergePull,
  usePulls,
  useRepos,
} from "../features/repos/api";
import { useIssues } from "../features/scrum/api";
import { useAuthStore } from "../lib/auth-store";
import {
  PR_STATUS_LABEL,
  formatShortDate,
  pluralize,
} from "../lib/format";

function prTone(status: PullRequestStatus): Tone {
  if (status === PullRequestStatus.MERGED) return "pine";
  if (status === PullRequestStatus.OPEN) return "cobalt";
  return "neutral";
}

const ISSUE_REF_PATTERN =
  /(\b(?:fixes|closes|refs)\s+(?:[A-Z][A-Z0-9]+-\d+|#\d+)\b)/gi;

function CommitMessage({ message }: { message: string }) {
  const parts = message.split(ISSUE_REF_PATTERN);
  return (
    <p className="text-sm font-medium leading-snug text-ink">
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <code
            key={idx}
            className="rounded bg-pine-soft px-1 py-0.5 font-mono text-xs font-medium text-pine"
          >
            {part}
          </code>
        ) : (
          <Fragment key={idx}>{part}</Fragment>
        ),
      )}
    </p>
  );
}

export function ReposPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const pid = projectId!;
  const user = useAuthStore((s) => s.user);

  const repos = useRepos(pid);
  const issues = useIssues(pid);
  const createRepo = useCreateRepo(pid);

  const [selected, setSelected] = useState<string | undefined>();
  const [showNewRepo, setShowNewRepo] = useState(false);
  const [repoName, setRepoName] = useState("");

  const [showCommitForm, setShowCommitForm] = useState(false);
  const [commitMsg, setCommitMsg] = useState("");
  const [commitBranch, setCommitBranch] = useState("main");
  const [commitPrId, setCommitPrId] = useState("");

  const [showPrForm, setShowPrForm] = useState(false);
  const [prTitle, setPrTitle] = useState("");
  const [prSource, setPrSource] = useState("");
  const [selectedPrIssueIds, setSelectedPrIssueIds] = useState<string[]>([]);
  const [dismissedBranchIssueIds, setDismissedBranchIssueIds] = useState<
    string[]
  >([]);

  useEffect(() => {
    setSelected(undefined);
    setShowNewRepo(false);
    setShowCommitForm(false);
    setShowPrForm(false);
    setCommitPrId("");
    setSelectedPrIssueIds([]);
    setDismissedBranchIssueIds([]);
  }, [pid]);

  useEffect(() => {
    if (!selected && repos.data?.length) {
      setSelected(repos.data[0]!.id);
    }
  }, [repos.data, selected]);

  useEffect(() => {
    setCommitPrId("");
    setSelectedPrIssueIds([]);
    setDismissedBranchIssueIds([]);
  }, [selected]);

  const activeRepo = repos.data?.find((r) => r.id === selected);
  const commits = useCommits(selected);
  const pulls = usePulls(selected);
  const createCommit = useCreateCommit(selected ?? "");
  const createPull = useCreatePull(selected ?? "");
  const merge = useMergePull(selected ?? "");

  const openPulls = useMemo(
    () => (pulls.data ?? []).filter((pr) => pr.status === PullRequestStatus.OPEN),
    [pulls.data],
  );

  const projectIssues = issues.data ?? [];
  const validProjectIssueIds = useMemo(
    () => new Set(projectIssues.map((i) => i.id)),
    [projectIssues],
  );

  // Discover issue IDs already referenced by commits on the typed PR source branch
  // so recording a `Fixes KEY-1` commit and then opening a PR for that branch
  // carries those issue links into the PR automatically.
  const branchCommitIssueIds = useMemo(() => {
    const branch = prSource.trim();
    if (!branch || !commits.data?.length) return [];
    const found = new Set<string>();
    for (const c of commits.data) {
      if (c.branch === branch) {
        for (const issueId of c.linkedIssueIds) {
          if (validProjectIssueIds.has(issueId)) {
            found.add(issueId);
          }
        }
      }
    }
    return Array.from(found);
  }, [commits.data, prSource, validProjectIssueIds]);

  const effectivePrIssueIds = useMemo(() => {
    const dismissed = new Set(dismissedBranchIssueIds);
    const merged = new Set<string>();
    for (const id of branchCommitIssueIds) {
      if (!dismissed.has(id)) merged.add(id);
    }
    for (const id of selectedPrIssueIds) {
      if (validProjectIssueIds.has(id)) merged.add(id);
    }
    return Array.from(merged);
  }, [
    branchCommitIssueIds,
    dismissedBranchIssueIds,
    selectedPrIssueIds,
    validProjectIssueIds,
  ]);

  const togglePrIssue = (issueId: string) => {
    const isChecked = effectivePrIssueIds.includes(issueId);
    const isFromBranch = branchCommitIssueIds.includes(issueId);
    if (isChecked) {
      setSelectedPrIssueIds((prev) => prev.filter((id) => id !== issueId));
      if (isFromBranch) {
        setDismissedBranchIssueIds((prev) =>
          prev.includes(issueId) ? prev : [...prev, issueId],
        );
      }
    } else {
      setDismissedBranchIssueIds((prev) => prev.filter((id) => id !== issueId));
      setSelectedPrIssueIds((prev) =>
        prev.includes(issueId) ? prev : [...prev, issueId],
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Repositories
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Simulated commits and pull requests that cross-link and close issues
            on merge.
          </p>
        </div>

        <Button
          variant={showNewRepo ? "ghost" : "primary"}
          onClick={() => setShowNewRepo((v) => !v)}
        >
          {showNewRepo ? (
            "Cancel"
          ) : (
            <>
              <PlusIcon size={15} />
              <span>Add repository</span>
            </>
          )}
        </Button>
      </header>

      {showNewRepo && (
        <Card className="mt-5 p-4">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const trimmed = repoName.trim();
              if (!trimmed) return;
              const slug = trimmed
                .toLowerCase()
                .replace(/[^a-z0-9-_]+/g, "-")
                .replace(/^-+|-+$/g, "");
              try {
                const created = await createRepo.mutateAsync({
                  name: trimmed,
                  slug: slug || "repo",
                });
                setSelected(created.id);
                setRepoName("");
                setShowNewRepo(false);
              } catch {
                /* surfaced via createRepo.isError */
              }
            }}
          >
            <div className="min-w-[220px] flex-1">
              <Field id="new-repo-name" label="Repository name">
                <Input
                  id="new-repo-name"
                  placeholder="deployment-scripts"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  required
                />
              </Field>
            </div>
            <Button type="submit" disabled={createRepo.isPending}>
              {createRepo.isPending ? "Creating…" : "Create repository"}
            </Button>
          </form>
          {createRepo.isError && (
            <div className="mt-3">
              <ErrorNote message="Could not create repository. Check that the name produces a unique slug." />
            </div>
          )}
        </Card>
      )}

      {repos.isLoading ? (
        <div className="mt-6">
          <Spinner label="Loading repositories…" />
        </div>
      ) : repos.isError ? (
        <div className="mt-6">
          <ErrorNote message="Could not load project repositories." />
        </div>
      ) : !repos.data || repos.data.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No repositories connected"
            detail="Add a simulated repository to track commits, pull requests, and webhook payloads."
            action={
              !showNewRepo ? (
                <Button onClick={() => setShowNewRepo(true)}>
                  <PlusIcon size={15} />
                  <span>Add repository</span>
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <>
          {/* Clean underline repository switcher */}
          <div
            role="tablist"
            aria-label="Project repositories"
            className="mt-4 flex flex-wrap items-center gap-1 border-b border-hairline"
          >
            {repos.data.map((repo) => {
              const isSelected = repo.id === selected;
              return (
                <button
                  key={repo.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelected(repo.id)}
                  className={cx(
                    "-mb-px flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm transition-colors",
                    isSelected
                      ? "border-pine font-medium text-ink"
                      : "border-transparent text-ink-secondary hover:border-hairline-strong hover:text-ink",
                  )}
                >
                  <span>{repo.name}</span>
                  <code className="font-mono text-xs text-ink-muted">
                    {repo.defaultBranch}
                  </code>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid items-start gap-8 xl:grid-cols-2">
            {/* Commits ledger */}
            <section>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CommitIcon size={15} className="text-ink-muted" />
                  <h2 className="text-sm font-semibold text-ink">Commits</h2>
                  {commits.data && (
                    <span className="font-mono text-xs tabular-nums text-ink-muted">
                      {commits.data.length}
                    </span>
                  )}
                </div>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => setShowCommitForm((v) => !v)}
                >
                  {showCommitForm ? (
                    "Cancel"
                  ) : (
                    <>
                      <PlusIcon size={13} />
                      <span>Record commit</span>
                    </>
                  )}
                </Button>
              </div>

              {showCommitForm && selected && (
                <Card className="mb-3 p-4">
                  <form
                    className="flex flex-col gap-3"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!commitMsg.trim()) return;
                      const validPrId = openPulls.some(
                        (pr) => pr.id === commitPrId,
                      )
                        ? commitPrId
                        : undefined;
                      try {
                        await createCommit.mutateAsync({
                          message: commitMsg.trim(),
                          branch:
                            commitBranch.trim() ||
                            activeRepo?.defaultBranch ||
                            "main",
                          authorEmail: user?.email ?? "demo@pmgt.dev",
                          authorName: user?.name ?? "Demo User",
                          pullRequestId: validPrId,
                        });
                        setCommitMsg("");
                        setCommitPrId("");
                        setShowCommitForm(false);
                      } catch {
                        /* surfaced via createCommit.isError */
                      }
                    }}
                  >
                    <Field
                      id="commit-message"
                      label="Commit message"
                      hint="Use Fixes KEY-1 to link issues"
                    >
                      <Input
                        id="commit-message"
                        placeholder="Fix token refresh race condition (Fixes PMGT-5)"
                        value={commitMsg}
                        onChange={(e) => setCommitMsg(e.target.value)}
                        required
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field id="commit-branch" label="Branch">
                        <Input
                          id="commit-branch"
                          className="font-mono text-xs"
                          value={commitBranch}
                          onChange={(e) => setCommitBranch(e.target.value)}
                        />
                      </Field>
                      <Field
                        id="commit-pr"
                        label="Attach to pull request"
                        hint="Optional"
                      >
                        <Select
                          id="commit-pr"
                          className="w-full"
                          value={commitPrId}
                          onChange={(e) => {
                            const nextPrId = e.target.value;
                            setCommitPrId(nextPrId);
                            const matched = openPulls.find(
                              (pr) => pr.id === nextPrId,
                            );
                            if (matched) {
                              setCommitBranch(matched.sourceBranch);
                            }
                          }}
                        >
                          <option value="">None (direct commit)</option>
                          {openPulls.map((pr) => (
                            <option key={pr.id} value={pr.id}>
                              #{pr.number} {pr.title}
                            </option>
                          ))}
                        </Select>
                      </Field>
                    </div>
                    {createCommit.isError && (
                      <ErrorNote message="Could not record commit. Check your branch or pull request selection." />
                    )}
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={createCommit.isPending}
                      >
                        {createCommit.isPending ? "Saving…" : "Commit"}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {commits.isLoading ? (
                <Spinner label="Loading commits…" />
              ) : commits.data && commits.data.length > 0 ? (
                <Card className="overflow-hidden">
                  <ul className="divide-y divide-hairline">
                    {commits.data.map((c) => (
                      <li key={c.id} className="px-4 py-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <CommitMessage message={c.message} />
                          <code className="shrink-0 rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-xs text-ink-secondary">
                            {c.sha.slice(0, 7)}
                          </code>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                          <span className="text-ink-secondary">
                            {c.authorName}
                          </span>
                          <code className="font-mono">{c.branch}</code>
                          <span className="font-mono tabular-nums">
                            {formatShortDate(c.committedAt)}
                          </span>
                          {c.linkedIssueIds.length > 0 && (
                            <StatusTag tone="ochre">
                              {pluralize(
                                c.linkedIssueIds.length,
                                "linked issue",
                              )}
                            </StatusTag>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : (
                <EmptyState
                  title="No commits recorded"
                  detail="Record a commit referencing an issue key (e.g. Fixes PMGT-1) to link activity here."
                />
              )}
            </section>

            {/* Pull requests ledger */}
            <section>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PullRequestIcon size={15} className="text-ink-muted" />
                  <h2 className="text-sm font-semibold text-ink">
                    Pull requests
                  </h2>
                  {pulls.data && (
                    <span className="font-mono text-xs tabular-nums text-ink-muted">
                      {pulls.data.length}
                    </span>
                  )}
                </div>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => setShowPrForm((v) => !v)}
                >
                  {showPrForm ? (
                    "Cancel"
                  ) : (
                    <>
                      <PlusIcon size={13} />
                      <span>Open pull request</span>
                    </>
                  )}
                </Button>
              </div>

              {showPrForm && selected && (
                <Card className="mb-3 p-4">
                  <form
                    className="flex flex-col gap-3"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!prTitle.trim() || !prSource.trim()) return;
                      try {
                        await createPull.mutateAsync({
                          title: prTitle.trim(),
                          sourceBranch: prSource.trim(),
                          targetBranch: activeRepo?.defaultBranch ?? "main",
                          issueIds:
                            effectivePrIssueIds.length > 0
                              ? effectivePrIssueIds
                              : undefined,
                        });
                        setPrTitle("");
                        setPrSource("");
                        setSelectedPrIssueIds([]);
                        setDismissedBranchIssueIds([]);
                        setShowPrForm(false);
                      } catch {
                        /* surfaced via createPull.isError */
                      }
                    }}
                  >
                    <Field id="pr-title" label="Pull request title">
                      <Input
                        id="pr-title"
                        placeholder="Wire refresh-token retry logic"
                        value={prTitle}
                        onChange={(e) => setPrTitle(e.target.value)}
                        required
                      />
                    </Field>

                    <Field
                      id="pr-source"
                      label="Source branch"
                      hint={`into ${activeRepo?.defaultBranch ?? "main"}`}
                    >
                      <Input
                        id="pr-source"
                        className="font-mono text-xs"
                        placeholder="feat/auth-refresh"
                        value={prSource}
                        onChange={(e) => {
                          setPrSource(e.target.value);
                          setDismissedBranchIssueIds([]);
                        }}
                        required
                      />
                    </Field>

                    {projectIssues.length > 0 && (
                      <div>
                        <div className="mb-1.5 flex items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-ink">
                            Link issues
                          </span>
                          <span className="text-xs text-ink-muted">
                            {branchCommitIssueIds.length > 0
                              ? `${pluralize(branchCommitIssueIds.length, "issue")} matched from branch commits`
                              : "Auto-closed on merge"}
                          </span>
                        </div>
                        <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-hairline bg-canvas/60 p-2">
                          {projectIssues.map((issue) => {
                            const checked = effectivePrIssueIds.includes(
                              issue.id,
                            );
                            const isDone = issue.status === IssueStatus.DONE;
                            return (
                              <label
                                key={issue.id}
                                className={cx(
                                  "inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-xs transition-colors",
                                  checked
                                    ? "border-pine bg-pine-soft text-pine"
                                    : "border-hairline-strong bg-surface text-ink-secondary hover:border-ink/40",
                                  isDone && !checked && "opacity-65",
                                )}
                              >
                                <input
                                  type="checkbox"
                                  className="accent-pine"
                                  checked={checked}
                                  onChange={() => togglePrIssue(issue.id)}
                                />
                                <span className="font-mono font-medium">
                                  {issue.key}
                                </span>
                                <span className="truncate">{issue.title}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {createPull.isError && (
                      <ErrorNote message="Could not open pull request. Check the branch and linked issues." />
                    )}

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={createPull.isPending}
                      >
                        {createPull.isPending ? "Opening…" : "Open PR"}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {pulls.isLoading ? (
                <Spinner label="Loading pull requests…" />
              ) : pulls.data && pulls.data.length > 0 ? (
                <Card className="overflow-hidden">
                  <ul className="divide-y divide-hairline">
                    {pulls.data.map((pr) => (
                      <li key={pr.id} className="px-4 py-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-xs text-ink-muted">
                                #{pr.number}
                              </span>
                              <span className="text-sm font-medium text-ink">
                                {pr.title}
                              </span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                              <code className="font-mono text-ink-secondary">
                                {pr.sourceBranch} → {pr.targetBranch}
                              </code>
                              <span>
                                {pluralize(
                                  pr.linkedIssueIds.length,
                                  "linked issue",
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <StatusTag tone={prTone(pr.status)}>
                              {PR_STATUS_LABEL[pr.status]}
                            </StatusTag>
                            {pr.status === PullRequestStatus.OPEN && (
                              <Button
                                variant="accent"
                                size="sm"
                                onClick={() => merge.mutate(pr.id)}
                                disabled={merge.isPending}
                              >
                                Merge
                              </Button>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : (
                <EmptyState
                  title="No pull requests open"
                  detail={`Open a pull request into ${activeRepo?.defaultBranch ?? "main"} to test auto-closing linked issues on merge.`}
                />
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
