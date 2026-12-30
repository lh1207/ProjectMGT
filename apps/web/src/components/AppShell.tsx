import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useProjects } from "../features/projects/api";
import { useAuthStore } from "../lib/auth-store";
import { useProjectRealtime } from "../lib/socket";
import {
  ArrowLeftIcon,
  BacklogIcon,
  BoardIcon,
  BrandMark,
  ChevronDownIcon,
  LogoutIcon,
  MilestoneIcon,
  RepoIcon,
} from "./Icons";
import { cx } from "./ui";

const NAV = [
  { to: "board", label: "Board", Icon: BoardIcon },
  { to: "backlog", label: "Backlog", Icon: BacklogIcon },
  { to: "repos", label: "Repositories", Icon: RepoIcon },
  { to: "milestones", label: "Milestones", Icon: MilestoneIcon },
] as const;

// Project workspace layout: persistent warm-stone rail with real project
// context + switcher, paired with a full-height scrollable content canvas.
export function AppShell() {
  const { projectId } = useParams<{ projectId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const projects = useProjects();
  useProjectRealtime(projectId);

  const activeProject = projects.data?.find((p) => p.id === projectId);
  const currentTab =
    location.pathname.split("/").filter(Boolean).at(-1) ?? "board";

  const onSwitchProject = (nextId: string) => {
    if (!nextId || nextId === projectId) return;
    const targetTab = NAV.some((n) => n.to === currentTab)
      ? currentTab
      : "board";
    navigate(`/projects/${nextId}/${targetTab}`);
  };

  const handleSignOut = () => {
    clear();
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col md:flex-row">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between border-b border-hairline bg-[#EFECE4] px-4 py-2.5 md:hidden">
        <div className="flex items-center gap-2.5">
          <Link to="/projects" className="flex items-center gap-2">
            <BrandMark size={20} />
            <span className="text-sm font-semibold tracking-tight text-ink">
              {activeProject ? activeProject.key : "ProjectMGT"}
            </span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <nav className="flex items-center gap-1" aria-label="Workspace">
            {NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cx(
                    "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-surface text-ink shadow-card"
                      : "text-ink-secondary hover:text-ink",
                  )
                }
              >
                {label === "Repositories" ? "Repos" : label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="rounded-md p-1.5 text-ink-secondary hover:bg-recessed hover:text-ink"
          >
            <LogoutIcon size={15} />
          </button>
        </div>
      </div>

      {/* Desktop workspace rail */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-hairline bg-[#EFECE4] md:flex">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3.5">
          <Link
            to="/projects"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-offset-4"
          >
            <BrandMark size={22} />
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              ProjectMGT
            </span>
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-recessed hover:text-ink"
            title="All projects"
          >
            <ArrowLeftIcon size={13} />
            <span>Index</span>
          </Link>
        </div>

        {/* Active project context & switcher */}
        <div className="border-b border-hairline px-3 py-3">
          <div className="relative">
            <label htmlFor="project-switcher" className="sr-only">
              Switch project
            </label>
            <select
              id="project-switcher"
              value={projectId ?? ""}
              onChange={(e) => onSwitchProject(e.target.value)}
              className="w-full appearance-none rounded-md border border-hairline-strong bg-surface py-2 pl-2.5 pr-8 text-sm font-medium text-ink transition-colors hover:border-ink/40 focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15"
            >
              {projects.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.key} — {p.name}
                </option>
              )) ?? (
                <option value={projectId ?? ""}>
                  {activeProject
                    ? `${activeProject.key} — ${activeProject.name}`
                    : "Loading project…"}
                </option>
              )}
            </select>
            <ChevronDownIcon
              size={14}
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
          </div>
          {activeProject?.description && (
            <p className="mt-2 line-clamp-2 px-0.5 text-xs leading-relaxed text-ink-secondary">
              {activeProject.description}
            </p>
          )}
        </div>

        {/* Primary workspace navigation */}
        <nav
          aria-label="Project sections"
          className="flex flex-col gap-0.5 px-2.5 py-3"
        >
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cx(
                  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors duration-150",
                  isActive
                    ? "bg-surface font-medium text-ink shadow-card"
                    : "font-normal text-ink-secondary hover:bg-recessed/70 hover:text-ink",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={16}
                    className={isActive ? "text-pine" : "text-ink-muted"}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Signed-in account footer */}
        <div className="mt-auto border-t border-hairline px-3 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {user?.name ?? "Signed in"}
              </p>
              {user?.email && (
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
              )}
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-hairline-strong bg-surface px-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-ink/40 hover:text-ink"
              title="Sign out"
            >
              <LogoutIcon size={13} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace canvas */}
      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <main className="min-h-0 flex-1 overflow-auto px-5 py-6 sm:px-7 lg:px-9 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
