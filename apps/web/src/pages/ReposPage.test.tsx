import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReposPage } from "./ReposPage";

vi.mock("../lib/api", () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { http } from "../lib/api";

function renderReposPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={["/projects/p1/repos"]}>
        <Routes>
          <Route path="/projects/:projectId/repos" element={<ReposPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ReposPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const getMock = http.get as ReturnType<typeof vi.fn>;
    getMock.mockImplementation(async (url: string) => {
      if (url === "/projects/p1/repos") {
        return {
          data: [
            {
              id: "r1",
              projectId: "p1",
              name: "platform",
              slug: "platform",
              defaultBranch: "main",
              provider: "SIMULATED",
              webhookSecret: "sec",
              createdAt: "2026-12-30T00:00:00.000Z",
            },
          ],
        };
      }
      if (url === "/projects/p1/issues") {
        return {
          data: [
            {
              id: "iss-1",
              projectId: "p1",
              sprintId: "s1",
              milestoneId: null,
              key: "PMGT-1",
              title: "Fix auth refresh",
              description: null,
              type: "BUG",
              status: "IN_PROGRESS",
              priority: "HIGH",
              storyPoints: 3,
              boardRank: "i",
              assigneeId: null,
              reporterId: "u1",
              createdAt: "2026-12-30T00:00:00.000Z",
              closedAt: null,
            },
          ],
        };
      }
      if (url === "/repos/r1/commits") {
        return {
          data: [
            {
              id: "c1",
              repositoryId: "r1",
              sha: "abc1234",
              message: "Handle token expiry (Fixes PMGT-1)",
              authorEmail: "demo@pmgt.dev",
              authorName: "Demo User",
              branch: "feat/auth-refresh",
              committedAt: "2026-12-30T00:00:00.000Z",
              pullRequestId: null,
              linkedIssueIds: ["iss-1"],
            },
          ],
        };
      }
      if (url === "/repos/r1/pulls") {
        return {
          data: [
            {
              id: "pr-1",
              repositoryId: "r1",
              number: 1,
              title: "Auth refresh PR",
              body: null,
              status: "OPEN",
              sourceBranch: "feat/auth-refresh",
              targetBranch: "main",
              authorId: "u1",
              createdAt: "2026-12-30T00:00:00.000Z",
              mergedAt: null,
              linkedIssueIds: [],
            },
          ],
        };
      }
      return { data: [] };
    });
  });

  it("links branch-commit issues automatically when opening a pull request", async () => {
    const user = userEvent.setup();
    const postMock = http.post as ReturnType<typeof vi.fn>;
    postMock.mockResolvedValueOnce({ data: { id: "pr-2" } });

    renderReposPage();

    await user.click(
      await screen.findByRole("button", { name: /open pull request/i }),
    );
    await user.type(screen.getByLabelText("Pull request title"), "Merge auth fix");
    await user.type(screen.getByLabelText(/source branch/i), "feat/auth-refresh");

    const issueCheckbox = await screen.findByRole("checkbox", {
      name: /PMGT-1/i,
    });
    expect(issueCheckbox).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Open PR" }));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith(
        "/repos/r1/pulls",
        expect.objectContaining({
          title: "Merge auth fix",
          sourceBranch: "feat/auth-refresh",
          issueIds: ["iss-1"],
        }),
      ),
    );
  });

  it("sends pullRequestId when attaching a recorded commit to an open PR", async () => {
    const user = userEvent.setup();
    const postMock = http.post as ReturnType<typeof vi.fn>;
    postMock.mockResolvedValueOnce({ data: { id: "c2" } });

    renderReposPage();

    await user.click(
      await screen.findByRole("button", { name: /record commit/i }),
    );
    await user.type(
      screen.getByLabelText(/commit message/i),
      "Retry refresh (Fixes PMGT-1)",
    );
    await user.selectOptions(
      screen.getByLabelText(/attach to pull request/i),
      "pr-1",
    );

    await user.click(screen.getByRole("button", { name: "Commit" }));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith(
        "/repos/r1/commits",
        expect.objectContaining({
          message: "Retry refresh (Fixes PMGT-1)",
          branch: "feat/auth-refresh",
          pullRequestId: "pr-1",
        }),
      ),
    );
  });
});
