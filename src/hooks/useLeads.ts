import { useState, useCallback, useEffect } from "react";
import { leads as examples, type Lead } from "@/lib/mock-data";
import { scheduleFields, scheduleValue } from "@/lib/schedule";
import { db } from "@/lib/supabase";
const key = "golden-demo-v2";
function read(): Lead[] {
  const saved = localStorage.getItem(key);
  return saved
    ? JSON.parse(saved)
    : examples.map((l, i) => ({
        ...l,
        nextFollowUp:
          l.stage !== "Closed" && l.nextFollowUp
            ? new Date(Date.now() + (i - 3) * 3600000).toISOString()
            : undefined,
      }));
}
export function addDemo(p: any) {
  const now = new Date().toISOString();
  const rows = read();
  localStorage.setItem(
    key,
    JSON.stringify([
      {
        id: crypto.randomUUID(),
        name: p.name,
        email: p.email,
        phone: p.phone,
        interest: p.property_interest,
        budget: p.budget,
        propertyType: p.property_type,
        agent: p.assigned_agent || "Unassigned",
        source: p.source,
        notes: p.notes,
        status: "Cold",
        stage: "New Lead",
        createdAt: now,
        lastContact: "",
        nationality: "—",
      },
      ...rows,
    ]),
  );
}
export async function save(l: Lead, previous: Lead) {
  if (!db) {
    const rows = read();
    if (!rows.some((r) => r.id === l.id)) throw Error();
    localStorage.setItem(key, JSON.stringify(rows.map((r) => (r.id === l.id ? l : r))));
    return;
  }
  if (!l.rowId) throw Error("Missing row ID");
  const fields = (l: Lead) => ({
    name: l.name,
    email: l.email,
    phone: l.phone,
    property_interest: l.interest,
    budget: l.budget,
    assigned_agent: l.agent,
    pipeline_stage: l.stage,
    notes: l.notes,
    ...scheduleFields(l.nextFollowUp),
    follow_up_completed_at: l.completed || null,
    deal_value: l.deal,
    commission: l.commission,
  });
  const before = fields(previous);
  const patch = Object.fromEntries(
    Object.entries(fields(l)).filter(([k, v]) => before[k as keyof typeof before] !== v),
  );
  if (!Object.keys(patch).length) return;
  const { error } = await db
    .from("leads")
    .update(patch)
    .eq("id", l.rowId)
    .select("lead_id")
    .single();
  if (error) throw error;
}
export function useLeads() {
  const [leads, set] = useState<Lead[]>([]),
    [isLoading, loading] = useState(true),
    [error, fail] = useState("");
  const refetch = useCallback(async () => {
    try {
      fail("");
      if (!db) {
        const rows = read();
        localStorage.setItem(key, JSON.stringify(rows));
        set(rows);
        return;
      }
      const { data, error } = await db
        .from("leads")
        .select(
          "id,qualification_status,preferred_area,bedrooms,buy_or_rent,timeline,lead_id,name,email,phone,budget,property_interest,property_type,temperature,pipeline_stage,assigned_agent,source,created_at,last_contacted_at,next_follow_up_at,follow_up_time,notes,follow_up_completed_at,deal_value,commission",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      set(
        data.map((r) => ({
          id: String(r.lead_id ?? r.id),
          rowId: r.id,
          qualification: r.qualification_status,
          area: r.preferred_area,
          bedrooms: r.bedrooms,
          intent: r.buy_or_rent,
          timeline: r.timeline,
          name: r.name || "",
          email: r.email || "",
          phone: String(r.phone ?? ""),
          nationality: "—",
          budget: Number(r.budget) || 0,
          interest: r.property_interest || "",
          propertyType: r.property_type || "—",
          status: r.temperature === "hot" ? "Hot" : r.temperature === "warm" ? "Warm" : "Cold",
          stage: r.pipeline_stage || "New Lead",
          agent: r.assigned_agent || "Unassigned",
          source: r.source || "Unknown",
          createdAt: r.created_at || "",
          lastContact: r.last_contacted_at || "",
          nextFollowUp: scheduleValue(r.next_follow_up_at, r.follow_up_time),
          notes: r.notes,
          completed: r.follow_up_completed_at,
          deal: r.deal_value == null ? null : Number(r.deal_value),
          commission: r.commission == null ? null : Number(r.commission),
        })),
      );
    } catch {
      fail("Cannot load CRM records. Check access and storage.");
    } finally {
      loading(false);
    }
  }, []);
  useEffect(() => {
    void refetch();
  }, [refetch]);
  return { leads, isLoading, error, refetch };
}
export function download(rows: Lead[]) {
  const csv = [
    ["Name", "Phone", "Email", "Stage", "Agent", "Budget AED", "Source"],
    ...rows.map((l) => [l.name, l.phone, l.email, l.stage, l.agent, String(l.budget), l.source]),
  ]
    .map((row) =>
      row.map((v) => '"' + v.replace(/^(?=\s*[=+@-])/, "'").replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "leads.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
