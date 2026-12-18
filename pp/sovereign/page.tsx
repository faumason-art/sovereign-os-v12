"use client";

/**
 * SOVEREIGN OS — COMMAND CENTRE
 * Route: /sovereign
 *
 * Dependencies:
 * Existing React, Next.js and Tailwind CSS only.
 * No additional packages or paid services.
 */

import { useMemo, useState, type FormEvent } from "react";

import {
  SOVEREIGN_ENGINES,
  SOVEREIGN_PILLARS,
  canCompleteWorkflowTask,
  getWorkflowSummary,
  type SovereignPillarId,
  type SovereignWorkflowTask,
} from "../../lib/sovereign-os";

function statusClasses(status: string): string {
  if (status === "foundation") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }

  if (status === "data-required") {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }

  return "border-slate-200 bg-slate-50 text-slate-600";
}

export default function SovereignOSCommandCentre() {
  const [activePillar, setActivePillar] =
    useState<SovereignPillarId>("invest");

  const [tasks, setTasks] = useState<SovereignWorkflowTask[]>([]);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPillar, setTaskPillar] =
    useState<SovereignPillarId>("invest");

  const [requiresApproval, setRequiresApproval] =
    useState(true);

  const [nextTaskId, setNextTaskId] = useState(1);

  const selectedPillar =
    SOVEREIGN_PILLARS.find(
      (pillar) => pillar.id === activePillar,
    ) ?? SOVEREIGN_PILLARS[0];

  const pillarEngines = SOVEREIGN_ENGINES.filter(
    (engine) => engine.pillar === activePillar,
  );

  const summary = useMemo(
    () => getWorkflowSummary(tasks),
    [tasks],
  );

  function addTask(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const cleanTitle = taskTitle.trim();

    if (!cleanTitle) return;

    const task: SovereignWorkflowTask = {
      id: `sovereign-task-${nextTaskId}`,
      title: cleanTitle,
      pillar: taskPillar,
      requiresHumanApproval: requiresApproval,
      approvalRecorded: false,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((previous) => [...previous, task]);
    setNextTaskId((previous) => previous + 1);
    setTaskTitle("");
  }

  function recordApproval(taskId: string): void {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId
          ? { ...task, approvalRecorded: true }
          : task,
      ),
    );
  }

  function completeTask(taskId: string): void {
    setTasks((previous) =>
      previous.map((task) => {
        if (task.id !== taskId) return task;
        if (!canCompleteWorkflowTask(task)) return task;

        return { ...task, completed: true };
      }),
    );
  }

  function removeTask(taskId: string): void {
    setTasks((previous) =>
      previous.filter((task) => task.id !== taskId),
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-white text-slate-800">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-emerald-100/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[700px] h-96 w-96 rounded-full bg-amber-100/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1500px] px-4 py-7 sm:px-6 lg:px-8">
        <header className="overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-[0_18px_45px_-12px_rgba(16,185,129,0.16)]">
          <div className="p-6 sm:p-9">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                Actually Incredible AI
              </span>

              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-800">
                Unified Intelligence Platform
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                  SOVEREIGN{" "}
                  <span className="text-emerald-600">
                    OS
                  </span>
                </h1>

                <p className="mt-3 text-lg font-semibold text-slate-700">
                  The AI Operating System for Property
                </p>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  One intelligent platform connecting property
                  investment, institutional operations and
                  controlled automation.
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 px-5 py-4">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                  Platform architecture
                </div>

                <div className="mt-2 text-2xl font-bold text-slate-800">
                  3 Pillars
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  7 specialist intelligence engines
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 border-t border-slate-200">
            {SOVEREIGN_PILLARS.map((pillar, index) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActivePillar(pillar.id)}
                aria-pressed={activePillar === pillar.id}
                className={`border-r border-slate-200 p-4 text-left transition last:border-r-0 sm:p-6 ${
                  activePillar === pillar.id
                    ? "bg-emerald-50/70"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  0{index + 1}
                </div>

                <div className="mt-2 text-lg font-bold text-slate-800 sm:text-2xl">
                  {pillar.name}
                </div>

                <div className="mt-1 hidden text-xs leading-5 text-slate-500 sm:block">
                  {pillar.tagline}
                </div>

                <div
                  className={`mt-3 h-1 w-10 rounded-full ${
                    activePillar === pillar.id
                      ? "bg-emerald-500"
                      : "bg-slate-200"
                  }`}
                />
              </button>
            ))}
          </div>
        </header>

        <section className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-12px_rgba(16,185,129,0.10)] sm:p-8">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              Selected platform division
            </div>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
              {selectedPillar.name}
            </h2>

            <p className="mt-2 text-sm font-semibold text-amber-700">
              {selectedPillar.tagline}
            </p>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-500">
              {selectedPillar.description}
            </p>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-[#F9FBFD] p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
                Strategic purpose
              </div>

              <p className="mt-2 text-sm font-medium leading-6 text-slate-700">
                {selectedPillar.purpose}
              </p>
            </div>

            <div className="mt-7">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Core capabilities
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedPillar.capabilities.map((capability) => (
                  <div
                    key={capability}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                      ✓
                    </span>

                    <span className="text-sm leading-6 text-slate-700">
                      {capability}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-800">
                Development priority
              </div>

              <p className="mt-2 text-sm leading-6 text-slate-700">
                {selectedPillar.nextStep}
              </p>
            </div>
          </div>

          <aside className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-12px_rgba(217,119,6,0.08)] sm:p-7">
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
              Shared intelligence
            </div>

            <h2 className="mt-3 text-xl font-bold text-slate-800">
              Specialist engines
            </h2>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              The seven engines are designed to share evidence,
              challenge findings and support a unified decision report.
            </p>

            <div className="mt-5 space-y-3">
              {pillarEngines.map((engine) => (
                <div
                  key={engine.id}
                  className="rounded-xl border border-slate-200 bg-[#F9FBFD] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-800">
                      {engine.name}
                    </h3>

                    <span
                      className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${statusClasses(engine.status)}`}
                    >
                      {engine.statusLabel}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {engine.purpose}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-slate-200 pt-5">
              <div className="text-xs font-bold text-slate-700">
                Platform principle
              </div>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                No engine should present an assumption as a verified
                fact. Evidence, uncertainty and approval status must
                remain visible.
              </p>
            </div>
          </aside>
        </section>

        <section className="mt-7 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_45px_-12px_rgba(16,185,129,0.10)] sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">
                Human-controlled operations
              </div>

              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                Workflow Command Desk
              </h2>

              <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-500">
                Create and track work across the three platform
                divisions. Tasks requiring approval cannot be marked
                complete until approval has been recorded.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:min-w-[300px]">
              <div className="rounded-xl border border-slate-200 bg-[#F9FBFD] p-3">
                <div className="text-[9px] font-bold uppercase text-slate-400">
                  Total
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-slate-800">
                  {summary.total}
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                <div className="text-[9px] font-bold uppercase text-amber-700">
                  Approval
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-amber-800">
                  {summary.awaitingApproval}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                <div className="text-[9px] font-bold uppercase text-emerald-700">
                  Complete
                </div>
                <div className="mt-1 text-xl font-bold tabular-nums text-emerald-800">
                  {summary.completed}
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={addTask}
            className="mt-7 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-[#F9FBFD] p-4 lg:grid-cols-[1fr_180px_auto_auto]"
          >
            <label className="min-w-0">
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                New workflow task
              </span>

              <input
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="e.g. Review the property LIM"
                maxLength={120}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>

            <label>
              <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Division
              </span>

              <select
                value={taskPillar}
                onChange={(event) => setTaskPillar(event.target.value as SovereignPillarId)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
              >
                {SOVEREIGN_PILLARS.map((pillar) => (
                  <option key={pillar.id} value={pillar.id}>
                    {pillar.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={requiresApproval}
                onChange={(event) => setRequiresApproval(event.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Human approval
            </label>

            <button
              type="submit"
              className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-100"
            >
              Add task
            </button>
          </form>

          <div className="mt-6 space-y-3">
            {tasks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F9FBFD] p-8 text-center">
                <div className="text-sm font-bold text-slate-700">
                  Your workflow queue is ready
                </div>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Add your first task above. The queue currently
                  operates in this page session only; it is not yet
                  connected to a database or external agent service.
                </p>
              </div>
            ) : (
              tasks.map((task) => {
                const blocked =
                  !canCompleteWorkflowTask(task);

                const taskPillar = SOVEREIGN_PILLARS.find(
                  (pillar) => pillar.id === task.pillar,
                );

                const status = task.completed
                  ? "Complete"
                  : task.requiresHumanApproval && !task.approvalRecorded
                    ? "Awaiting human approval"
                    : task.requiresHumanApproval
                      ? "Approval recorded"
                      : "Ready";

                return (
                  <article
                    key={task.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-800">
                          {task.title}
                        </h3>

                        <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase text-slate-600">
                          {taskPillar?.name ?? task.pillar}
                        </span>
                      </div>

                      <p className={`mt-2 text-xs font-semibold ${
                        task.completed
                          ? "text-emerald-700"
                          : blocked
                            ? "text-amber-700"
                            : "text-slate-500"
                      }`}>
                        {status}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {task.requiresHumanApproval && !task.approvalRecorded && !task.completed ? (
                        <button
                          type="button"
                          onClick={() => recordApproval(task.id)}
                          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                        >
                          Record approval
                        </button>
                      ) : null}

                      {!task.completed ? (
                        <button
                          type="button"
                          disabled={blocked}
                          onClick={() => completeTask(task.id)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 enabled:hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Mark complete
                        </button>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => removeTask(task.id)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          <p className="mt-5 text-[10px] leading-5 text-slate-400">
            Approval records and workflow tasks currently exist only
            in the page's local state. This screen does not send
            instructions to agents, lenders, vendors or other services.
          </p>
        </section>

        <footer className="mt-7 flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400 sm:flex-row">
          <span>
            SOVEREIGN OS · THE AI OPERATING SYSTEM FOR PROPERTY
          </span>
          <span>
            Unified architecture · Version 1.0.0
          </span>
        </footer>
      </div>
    </main>
  );
}
