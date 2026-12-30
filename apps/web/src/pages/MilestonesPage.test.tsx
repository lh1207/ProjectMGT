import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MilestonesPage } from "./MilestonesPage";

vi.mock("../lib/api", () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import { http } from "../lib/api";

function SwitchProjectButton({ to }: { to: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(to)}>
      Switch project
    </button>
  );
}

describe("MilestonesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("clears selected sprint IDs when switching to another project", async () => {
    const user = userEvent.setup();
    const getMock = http.get as ReturnType<typeof vi.fn>;
    const postMock = http.post as ReturnType<typeof vi.fn>;

    getMock.mockImplementation(async (url: string) => {
      if (url === "/projects/p1/milestones") return { data: [] };
      if (url === "/projects/p2/milestones") return { data: [] };
      if (url === "/projects/p1/sprints") {
        return {
          data: [
            {
              id: "sprint-p1",
              projectId: "p1",
              name: "P1 Sprint 1",
              goal: null,
              status: "ACTIVE",
              startDate: null,
              endDate: null,
              committedPoints: 5,
              completedPoints: 2,
            },
          ],
        };
      }
      if (url === "/projects/p2/sprints") {
        return {
          data: [
            {
              id: "sprint-p2",
              projectId: "p2",
              name: "P2 Sprint 1",
              goal: null,
              status: "ACTIVE",
              startDate: null,
              endDate: null,
              committedPoints: 3,
              completedPoints: 0,
            },
          ],
        };
      }
      return { data: [] };
    });

    postMock.mockResolvedValueOnce({
      data: {
        id: "m2",
        projectId: "p2",
        name: "Release P2",
        description: null,
        status: "ACTIVE",
        startDate: null,
        targetDate: "2027-01-30T00:00:00.000Z",
        createdAt: "2026-12-30T00:00:00.000Z",
        sprintIds: [],
      },
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/projects/p1/milestones"]}>
          <Routes>
            <Route
              path="/projects/:projectId/milestones"
              element={
                <>
                  <SwitchProjectButton to="/projects/p2/milestones" />
                  <MilestonesPage />
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    const p1Buttons = await screen.findAllByRole("button", {
      name: /new milestone/i,
    });
    await user.click(p1Buttons[0]!);
    const p1SprintCheckbox = await screen.findByLabelText("P1 Sprint 1");
    await user.click(p1SprintCheckbox);
    expect(p1SprintCheckbox).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Switch project" }));

    const p2Buttons = await screen.findAllByRole("button", {
      name: /new milestone/i,
    });
    await user.click(p2Buttons[0]!);
    const p2SprintCheckbox = await screen.findByLabelText("P2 Sprint 1");
    expect(p2SprintCheckbox).not.toBeChecked();

    await user.type(screen.getByLabelText("Milestone name"), "Release P2");
    await user.click(screen.getByRole("button", { name: "Create milestone" }));

    await waitFor(() =>
      expect(postMock).toHaveBeenCalledWith(
        "/projects/p2/milestones",
        expect.objectContaining({
          name: "Release P2",
          sprintIds: undefined,
        }),
      ),
    );
  });
});
