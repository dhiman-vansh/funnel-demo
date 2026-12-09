import { listLeads } from "../../../lib/store";
export const dynamic = "force-dynamic";

const cell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET() {
  const leads = await listLeads(5000);
  const cols = ["createdAt", "status", "firstName", "lastName", "email", "phone", "zip", "propertyType", "yearBuilt", "sqft", "claims", "utm_source", "utm_campaign"];
  const rows = leads.map((l) =>
    cols.map((c) => cell(c === "createdAt" ? new Date(l.createdAt).toISOString() : c === "status" ? l.status : c.startsWith("utm_") ? l.utm?.[c] : l.data[c])).join(",")
  );
  return new Response([cols.join(","), ...rows].join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": 'attachment; filename="leads.csv"' },
  });
}
