import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { validateStep, STEPS } from "../../../lib/validate";
import { getLead, saveLead } from "../../../lib/store";

const UUID = /^[0-9a-f-]{36}$/i;
const err = (error, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return err("Invalid request."); }
  if (!body || typeof body !== "object") return err("Invalid request.");

  // Honeypot: bots fill the hidden field. Pretend success, store nothing.
  if (body.website) return NextResponse.json({ ok: true, id: randomUUID() });

  const { errors, clean } = validateStep(body.step, body.data);
  if (errors) return NextResponse.json({ errors }, { status: 422 });

  let lead = typeof body.id === "string" && UUID.test(body.id) ? await getLead(body.id) : null;
  if (!lead) {
    if (body.step !== "location") return err("Session expired. Please start again.", 409);
    const u = body.utm && typeof body.utm === "object" ? body.utm : {};
    const utm = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign"])
      if (typeof u[k] === "string") utm[k] = u[k].slice(0, 80);
    lead = {
      id: randomUUID(),
      createdAt: Date.now(),
      status: "partial",
      steps: [],
      utm,
      ua: (req.headers.get("user-agent") || "").slice(0, 200),
      data: {},
    };
  }

  // Steps must be completed in order.
  const idx = STEPS.indexOf(body.step);
  if (idx > lead.steps.length) return err("Please complete the previous step.", 409);

  lead.data = { ...lead.data, ...clean };
  if (!lead.steps.includes(body.step)) lead.steps.push(body.step);
  if (lead.steps.length === STEPS.length) {
    lead.status = "complete";
    lead.completedAt = Date.now();
  }
  lead.updatedAt = Date.now();
  await saveLead(lead);
  return NextResponse.json({ ok: true, id: lead.id });
}
