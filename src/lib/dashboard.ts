import type { Lead } from "@/lib/mock-data";

export function getKPIs(leads: Lead[]) {
  const total = leads.length;

  const hot = leads.filter((l) => l.status === "Hot").length;

  const appointments = leads.filter(
    (l) => l.stage === "Viewing Scheduled",
  ).length;

  const closed = leads.filter(
    (l) => l.stage === "Closed",
  ).length;

  const closedRevenue = leads
    .filter((l) => l.stage === "Closed")
    .reduce((sum, l) => sum + (l.commission??0), 0);

  const pipelineValue = leads.filter(l=>l.stage!=="Closed").reduce(
    (sum, l) => sum + l.budget,
    0,
  );

  return {
    total,
    hot,
    appointments,
    closed,
    closedRevenue,
    pipelineValue,
  };
}

export function getRecentLeads(leads: Lead[]) {
  return [...leads]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);
}

export function getUpcomingFollowUps(leads: Lead[]) {
  return leads
    .filter((l) => l.nextFollowUp)
    .sort((a, b) =>
      (a.nextFollowUp || "").localeCompare(
        b.nextFollowUp || "",
      ),
    )
    .slice(0, 5);
}

export function getPipelineValueCards(leads: Lead[]) {
    const totalPipeline = leads.filter(l=>l.stage!=="Closed").reduce((sum, lead) => sum + lead.budget, 0);
  
    const closedThisMonth = leads
      .filter((lead) => lead.stage === "Closed")
      .reduce((sum, lead) => sum + (lead.deal??0), 0);
  
    const averageDealSize = totalPipeline / Math.max(1,leads.filter(l=>l.stage!=="Closed").length);
  
    const atRiskPipeline = leads
      .filter((lead) => lead.status === "Hot" && lead.stage !== "Closed")
      .reduce((sum, lead) => sum + lead.budget, 0);
  
    return [
      {
        label: "Open budgets",
        value: totalPipeline,
        hint: "Total value of all active leads",
        tone: "primary" as const,
      },
      {
        label: "Recorded sales",
        value: closedThisMonth,
        hint: "Closed deals with recorded values",
        tone: "success" as const,
      },
      {
        label: "Average open budget",
        value: averageDealSize,
        hint: "Per open lead",
        tone: "gold" as const,
      },
      {
        label: "Hot lead budgets",
        value: atRiskPipeline,
        hint: "Hot leads not yet closed",
        tone: "hot" as const,
      },
    ];
  }

export function getLeadSourcesChart(leads: Lead[]) {
  return Object.values(
    leads.reduce(
      (acc, lead) => {
        if (!acc[lead.source]) {
          acc[lead.source] = {
            source: lead.source,
            count: 0,
          };
        }

        acc[lead.source].count++;

        return acc;
      },
      {} as Record<
        string,
        {
          source: string;
          count: number;
        }
      >,
    ),
  );
}

export function getMonthlyLeadInflow(leads: Lead[]) {
    const monthMap = new Map<string, { month: string; leads: number; deals: number }>();
  
    [...leads].reverse().forEach((lead) => {
      if (!lead.createdAt) return;
      const date = new Date(lead.createdAt);
      const month = date.toLocaleString("en-US", { month:"short",year:"numeric",timeZone:"Asia/Dubai" });
  
      if (!monthMap.has(month)) {
        monthMap.set(month, { month, leads: 0, deals: 0 });
      }
  
      const entry = monthMap.get(month)!;
      entry.leads += 1;
  
      if (lead.stage === "Closed") {
        entry.deals += 1;
      }
    });
  
    return Array.from(monthMap.values());
  }

  