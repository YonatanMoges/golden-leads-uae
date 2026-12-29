import { dubaiLocal, scheduleValue } from "@/lib/schedule";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { pipelineStages, type Lead } from "@/lib/mock-data";
import { useLeads, save } from "@/hooks/useLeads";
export const Route = createFileRoute("/lead-details/$leadId")({ component: Details });
function Details() {
  const { leadId } = Route.useParams(),
    { leads, error, isLoading } = useLeads();
  const lead = leads.find((l) => l.id === leadId);
  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link to="/leads">← Leads</Link>
      {lead ? (
        <Editor key={leadId} initial={lead} />
      ) : (
        <p>{error || (isLoading ? "Loading…" : "Lead unavailable")}</p>
      )}
    </div>
  );
}
function Editor({ initial }: { initial: Lead }) {
  const [baseline, remember] = useState(initial);
  const [l, set] = useState(initial),
    [busy, wait] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        wait(true);
        try {
          await save(l, baseline);
          remember(l);
          toast.success("Lead saved");
        } catch {
          toast.error("Save failed. Check permissions and retry.");
        } finally {
          wait(false);
        }
      }}
    >
      <h1 className="my-6 text-2xl font-semibold">
        {l.name} · {l.status}
      </h1>
      {l.rowId && (
        <p className="mb-4 text-sm">
          Qualification · {l.qualification || "Pending"} · {l.intent || "Intent pending"} ·{" "}
          {l.area || l.interest} · {l.bedrooms ?? "—"} bedrooms · {l.timeline || "Timeline pending"}
        </p>
      )}
      <fieldset
        disabled={busy}
        className="grid gap-5 rounded-xl border bg-card p-6 sm:grid-cols-2 [&_input]:w-full [&_input]:rounded-md [&_input]:border [&_input]:p-2"
      >
        {(
          ["name", "phone", "email", "agent", "interest", "budget", "deal", "commission"] as const
        ).map((k) => {
          const money = ["budget", "deal", "commission"].includes(k);
          return (
            <label key={k} className="capitalize">
              {k}
              {money ? " (AED)" : ""}
              <input
                readOnly={!!l.rowId && k === "phone"}
                required={["name", "phone", "budget"].includes(k)}
                type={money ? "number" : k === "email" ? "email" : "text"}
                min="0"
                step="0.01"
                value={l[k] ?? ""}
                onChange={(e) =>
                  set({
                    ...l,
                    [k]: money
                      ? e.target.value === ""
                        ? null
                        : Number(e.target.value)
                      : e.target.value,
                  })
                }
              />
            </label>
          );
        })}
        <label>
          Pipeline stage
          <select
            className="block w-full rounded-md border p-2"
            value={l.stage}
            onChange={(e) => set({ ...l, stage: e.target.value as Lead["stage"] })}
          >
            {pipelineStages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Next follow-up · Dubai
          <input
            type="date"
            value={l.nextFollowUp ? dubaiLocal(l.nextFollowUp).slice(0, 10) : ""}
            onChange={(e) =>
              set({
                ...l,
                nextFollowUp: scheduleValue(
                  e.target.value,
                  l.nextFollowUp ? dubaiLocal(l.nextFollowUp).slice(11) : null,
                ),
                completed: null,
              })
            }
          />
          <input
            aria-label="Optional Dubai time"
            type="time"
            disabled={!l.nextFollowUp}
            value={l.nextFollowUp ? dubaiLocal(l.nextFollowUp).slice(11) : ""}
            onChange={(e) =>
              set({
                ...l,
                nextFollowUp: scheduleValue(
                  dubaiLocal(l.nextFollowUp!).slice(0, 10),
                  e.target.value,
                ),
                completed: null,
              })
            }
          />
        </label>
        <label className="sm:col-span-2">
          Notes
          <textarea
            className="block w-full rounded-md border p-3"
            rows={4}
            value={l.notes || ""}
            onChange={(e) => set({ ...l, notes: e.target.value })}
          />
        </label>
        <div>
          {l.source} · {l.propertyType}
          <div className="flex gap-4 text-sm underline">
            <a href={"tel:" + l.phone}>Call</a>
            <a href={"https://wa.me/" + l.phone.replace(/\D/g, "")}>WhatsApp</a>
            {l.email && <a href={"mailto:" + l.email}>Email</a>}
          </div>
        </div>
        <button className="rounded-lg bg-primary p-3 text-primary-foreground">
          {busy ? "Saving…" : "Save changes"}
        </button>
      </fieldset>
    </form>
  );
}
