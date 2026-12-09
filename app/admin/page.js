import { listLeads, usingRedis } from "../../lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Leads", robots: "noindex" };

const fmt = (t) => new Date(t).toISOString().replace("T", " ").slice(0, 16) + " UTC";

export default async function Admin() {
  const leads = await listLeads();
  const n = (s) => leads.filter((l) => l.steps.includes(s)).length;
  const done = leads.filter((l) => l.status === "complete").length;
  const rate = leads.length ? Math.round((done / leads.length) * 100) : 0;
  const stats = [
    ["Entered ZIP", n("location")],
    ["Added home details", n("details")],
    ["Completed", done],
    ["Completion rate", rate + "%"],
  ];
  return (
    <main className="admin">
      <header>
        <h1>Leads</h1>
        <a className="btn" href="/admin/export">Download CSV</a>
      </header>
      {!usingRedis && <p className="warn">No Redis connected. Leads are held in memory and will not persist on Vercel. See README.</p>}
      <div className="stats">
        {stats.map(([k, v]) => (
          <div key={k}><b>{v}</b><span>{k}</span></div>
        ))}
      </div>
      {leads.length === 0 ? (
        <p>No submissions yet. Complete the form on the home page and it will show up here.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>{["Time", "Status", "Name", "Email", "Phone", "ZIP", "Type", "Built", "Sq ft", "Claims", "Source"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {leads.map((l) => {
                const d = l.data;
                return (
                  <tr key={l.id}>
                    <td>{fmt(l.createdAt)}</td>
                    <td><span className={"tag " + l.status}>{l.status}</span></td>
                    <td>{d.firstName ? `${d.firstName} ${d.lastName}` : "-"}</td>
                    <td>{d.email || "-"}</td>
                    <td>{d.phone || "-"}</td>
                    <td>{d.zip}</td>
                    <td>{d.propertyType}</td>
                    <td>{d.yearBuilt || "-"}</td>
                    <td>{d.sqft || "-"}</td>
                    <td>{d.claims || "-"}</td>
                    <td>{l.utm?.utm_source || "direct"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
