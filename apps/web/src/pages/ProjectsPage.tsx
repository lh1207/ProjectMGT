import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  BrandMark,
  LogoutIcon,
  PlusIcon,
} from "../components/Icons";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Field,
  Input,
  Spinner,
} from "../components/ui";
import { useCreateProject, useProjects } from "../features/projects/api";
import { useAuthStore } from "../lib/auth-store";
import { formatShortDate, pluralize } from "../lib/format";

export function ProjectsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useProjects();
  const create = useCreateProject();
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  const [showForm, setShowForm] = useState(false);
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const project = await create.mutateAsync({
        key: key.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || undefined,
      });
      navigate(`/projects/${project.id}/board`);
    } catch {
      /* surfaced via create.isError */
    }
  };

  const projects = data ?? [];

  return (
    <div className="min-h-full bg-canvas">
      <header className="border-b border-hairline bg-surface">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={22} />
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              ProjectMGT
            </span>
          </div>
          <div className="flex items-center gap-3">
            {user?.name && (
              <span className="text-sm text-ink-secondary">{user.name}</span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clear();
                navigate("/login");
              }}
            >
              <LogoutIcon size={13} />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              Projects
            </h1>
            {!isLoading && !isError && (
              <p className="mt-1 text-sm text-ink-secondary">
                {pluralize(projects.length, "active workspace")}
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
                <span>New project</span>
              </>
            )}
          </Button>
        </div>

        {showForm && (
          <Card className="mt-6 p-5">
            <h2 className="text-sm font-semibold text-ink">
              Create a project
            </h2>
            <form
              className="mt-4 grid gap-4 sm:grid-cols-[120px_1fr]"
              onSubmit={onCreate}
            >
              <Field id="project-key" label="Key" hint="2–8 chars">
                <Input
                  id="project-key"
                  className="font-mono uppercase"
                  placeholder="CORE"
                  maxLength={10}
                  value={key}
                  onChange={(e) =>
                    setKey(e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
                  }
                  required
                />
              </Field>
              <Field id="project-name" label="Project name">
                <Input
                  id="project-name"
                  placeholder="Core Infrastructure"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
              <div className="sm:col-span-2">
                <Field
                  id="project-desc"
                  label="Description"
                  hint="Optional"
                >
                  <Input
                    id="project-desc"
                    placeholder="Short summary of scope or services tracked here"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Field>
              </div>
              <div className="flex items-center justify-end gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="subtle"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? "Creating…" : "Create project"}
                </Button>
              </div>
            </form>
            {create.isError && (
              <div className="mt-3">
                <ErrorNote message="Could not create project. Make sure the project key is unique." />
              </div>
            )}
          </Card>
        )}

        <div className="mt-6">
          {isLoading && <Spinner label="Loading projects…" />}
          {isError && (
            <ErrorNote message="Could not load projects from the server." />
          )}

          {!isLoading && !isError && projects.length === 0 && (
            <EmptyState
              title="No projects yet"
              detail="Create your first project to start tracking sprints, commits, and milestones."
              action={
                !showForm ? (
                  <Button onClick={() => setShowForm(true)}>
                    <PlusIcon size={15} />
                    <span>New project</span>
                  </Button>
                ) : undefined
              }
            />
          )}

          {!isLoading && !isError && projects.length > 0 && (
            <div className="overflow-hidden rounded-[10px] border border-hairline bg-surface">
              <div className="hidden grid-cols-[88px_minmax(0,1fr)_auto_110px] items-center gap-4 border-b border-hairline bg-[#F6F4EE] px-5 py-2.5 text-xs font-medium text-ink-muted sm:grid">
                <span>Key</span>
                <span>Workspace</span>
                <span>Jump to</span>
                <span className="text-right">Created</span>
              </div>

              <ul className="divide-y divide-hairline">
                {projects.map((p) => (
                  <li
                    key={p.id}
                    className="group transition-colors duration-150 hover:bg-[#F7F5EF]"
                  >
                    <div className="grid grid-cols-1 items-center gap-3 px-5 py-4 sm:grid-cols-[88px_minmax(0,1fr)_auto_110px] sm:gap-4">
                      <div>
                        <span className="inline-block rounded border border-hairline bg-recessed/70 px-2 py-0.5 font-mono text-xs font-medium text-ink">
                          {p.key}
                        </span>
                      </div>

                      <Link
                        to={`/projects/${p.id}/board`}
                        className="min-w-0 focus-visible:rounded"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[15px] font-medium text-ink group-hover:text-pine">
                            {p.name}
                          </span>
                          <ArrowRightIcon
                            size={14}
                            className="shrink-0 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100"
                          />
                        </div>
                        {p.description && (
                          <p className="mt-0.5 truncate text-sm text-ink-secondary">
                            {p.description}
                          </p>
                        )}
                      </Link>

                      <div className="flex flex-wrap items-center gap-1">
                        {[
                          { to: "board", label: "Board" },
                          { to: "backlog", label: "Backlog" },
                          { to: "repos", label: "Repos" },
                          { to: "milestones", label: "Milestones" },
                        ].map((tab) => (
                          <Link
                            key={tab.to}
                            to={`/projects/${p.id}/${tab.to}`}
                            className="rounded px-2 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-recessed hover:text-ink"
                          >
                            {tab.label}
                          </Link>
                        ))}
                      </div>

                      <div className="hidden text-right font-mono text-xs tabular-nums text-ink-muted sm:block">
                        {formatShortDate(p.createdAt)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
