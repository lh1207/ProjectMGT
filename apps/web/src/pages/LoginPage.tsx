import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrandMark } from "../components/Icons";
import { Button, ErrorNote, Field, Input } from "../components/ui";
import { useLogin, useRegister } from "../features/auth/api";

export function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("demo@pmgt.dev");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("");

  const login = useLogin();
  const register = useRegister();
  const active = mode === "login" ? login : register;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "login") {
        await login.mutateAsync({ email, password });
      } else {
        await register.mutateAsync({ email, password, name });
      }
      navigate("/projects");
    } catch {
      /* surfaced below via mutation error */
    }
  };

  return (
    <div className="grid min-h-full bg-surface lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
      {/* Left column: focused auth form */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center gap-2.5">
          <BrandMark size={24} />
          <span className="text-base font-semibold tracking-tight text-ink">
            ProjectMGT
          </span>
        </div>

        <div className="mx-auto my-12 w-full max-w-[360px]">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {mode === "login" ? "Sign in" : "Create an account"}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {mode === "login"
              ? "Access your projects, sprint boards, and repositories."
              : "Register a local workspace account on this instance."}
          </p>

          <form className="mt-7 flex flex-col gap-4" onSubmit={onSubmit}>
            {mode === "register" && (
              <Field id="auth-name" label="Full name">
                <Input
                  id="auth-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
            )}

            <Field id="auth-email" label="Email address">
              <Input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>

            <Field id="auth-password" label="Password">
              <Input
                id="auth-password"
                name="password"
                type="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>

            {active.isError && (
              <ErrorNote
                message={
                  mode === "login"
                    ? "Sign-in failed. Verify your email and password."
                    : "Registration failed. That email may already be in use."
                }
              />
            )}

            <Button
              type="submit"
              disabled={active.isPending}
              className="mt-1 w-full"
            >
              {active.isPending
                ? mode === "login"
                  ? "Signing in…"
                  : "Creating account…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </Button>
          </form>

          {mode === "login" && (
            <p className="mt-4 text-xs text-ink-muted">
              Seeded demo account:{" "}
              <code className="font-mono text-ink-secondary">demo@pmgt.dev</code>
            </p>
          )}

          <div className="mt-6 border-t border-hairline pt-5">
            <button
              type="button"
              className="text-sm font-medium text-pine hover:underline"
              onClick={() => {
                if (mode === "login") {
                  setMode("register");
                  if (email === "demo@pmgt.dev") setEmail("");
                  if (password === "password123") setPassword("");
                } else {
                  setMode("login");
                  if (!email) setEmail("demo@pmgt.dev");
                  if (!password) setPassword("password123");
                }
              }}
            >
              {mode === "login"
                ? "Need an account? Register instead"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>

        <p className="text-xs text-ink-muted">
          Self-hosted instance · Scrum, Git webhooks, and milestones
        </p>
      </div>

      {/* Right column: quiet architectural spec sheet — no fluff, no gradients */}
      <aside className="hidden flex-col justify-between border-l border-hairline bg-[#ECE8DF] px-12 py-12 lg:flex xl:px-16">
        <div className="max-w-md">
          <p className="text-xl font-medium leading-snug tracking-tight text-ink">
            One place to plan sprints, trace commits to issues, and watch
            milestones move when code merges.
          </p>

          <dl className="mt-10 divide-y divide-hairline-strong/70 border-y border-hairline-strong/70">
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4">
              <dt className="text-xs font-semibold text-ink">Scrum engine</dt>
              <dd className="text-sm leading-relaxed text-ink-secondary">
                Product backlog triage, LexoRank ordering, drag-and-drop sprint
                boards, and historical velocity rollups.
              </dd>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4">
              <dt className="text-xs font-semibold text-ink">
                Repo workflow
              </dt>
              <dd className="text-sm leading-relaxed text-ink-secondary">
                Commit parsers link{" "}
                <code className="rounded bg-surface/80 px-1 py-0.5 font-mono text-xs text-ink">
                  Fixes PMGT-1
                </code>{" "}
                automatically. Merging a pull request closes its referenced
                issues.
              </dd>
            </div>
            <div className="grid grid-cols-[120px_1fr] gap-4 py-4">
              <dt className="text-xs font-semibold text-ink">Milestones</dt>
              <dd className="text-sm leading-relaxed text-ink-secondary">
                Multi-sprint target dates with live completion rollups and
                schedule risk detection pushed over Socket.IO.
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center gap-6 font-mono text-xs text-ink-muted">
          <span>REST /api/v1</span>
          <span>Socket.IO rooms</span>
          <span>SQLite + Prisma</span>
        </div>
      </aside>
    </div>
  );
}
