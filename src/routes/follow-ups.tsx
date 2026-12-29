import { deadline } from "@/lib/schedule";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useLeads, save } from "@/hooks/useLeads";
import { useState } from "react";
import { toast } from "sonner";
export const Route = createFileRoute("/follow-ups")({ component: Tasks });
function Tasks() {
  const { leads, error, isLoading, refetch } = useLeads(),
    [busy, set] = useState(false);
  const rows = leads
    .filter((l) => l.nextFollowUp || l.completed)
    .sort(
      (a, b) => deadline(a.nextFollowUp || a.completed!) - deadline(b.nextFollowUp || b.completed!),
    );
  return (
    <section className="mx-auto max-w-5xl p-6">
      <h1 className="mb-5 text-2xl font-semibold">Follow-ups</h1>
      {error ||
        (isLoading
          ? "Loading…"
          : !rows.length
            ? "Schedule a follow-up from a lead profile."
            : null)}
      {["Overdue", "Upcoming", "Completed"].map((group) => {
        const tasks = rows.filter(
          (l) =>
            (l.nextFollowUp
              ? deadline(l.nextFollowUp) < Date.now()
                ? "Overdue"
                : "Upcoming"
              : "Completed") === group,
        );
        return (
          <div key={group}>
            <h2 className="my-4 font-semibold">
              {group} · {tasks.length}
            </h2>
            {tasks.map((l) => (
              <div className="flex flex-wrap items-center gap-4 border-b bg-card p-4" key={l.id}>
                <div className="grow">
                  <strong>{l.name}</strong> · {l.agent}
                  <p className="text-sm text-muted-foreground">
                    {l.nextFollowUp?.length === 10
                      ? l.nextFollowUp + " · Any time"
                      : new Date(l.nextFollowUp || l.completed!).toLocaleString("en-GB", {
                          timeZone: "Asia/Dubai",
                        })}{" "}
                    Dubai
                  </p>
                </div>
                <Link className="underline" to="/lead-details/$leadId" params={{ leadId: l.id }}>
                  Open / reschedule
                </Link>
                {l.nextFollowUp && (
                  <button
                    disabled={busy}
                    className="rounded-md border px-3 py-2"
                    onClick={async () => {
                      set(true);
                      try {
                        await save(
                          {
                            ...l,
                            nextFollowUp: undefined,
                            completed: new Date().toISOString(),
                          },
                          l,
                        );
                        await refetch();
                      } catch {
                        toast.error("Could not complete task");
                      } finally {
                        set(false);
                      }
                    }}
                  >
                    Complete
                  </button>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
