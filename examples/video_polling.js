// Nanhai Data Port — async text-to-video, submit once, poll with backoff.
// Keep the key server-side. Contract, route authorization, pricing and Paid Pilot scope must be confirmed in writing before use.
const KEY = process.env.NANHAI_API_KEY, BASE = "https://api.aaronalphax.com";
const h = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
// Never auto-retry a submit whose response you did not see: a second submit is a second deduction.
const r = await fetch(`${BASE}/v1/videos`, { method: "POST", headers: h,
  body: JSON.stringify({ model: "wan3.0-video", prompt: "A harbour at night, one lighthouse, slow push-in",
                         duration: 4, resolution: "720p" }) });
if (!r.ok) throw new Error(`submit ${r.status}: ${await r.text()}`);
const job = await r.json(); const id = job.id || job.job_id;
let wait = 5000; const deadline = Date.now() + 15 * 60 * 1000;
while (Date.now() < deadline) {
  await new Promise(s => setTimeout(s, wait)); wait = Math.min(wait * 1.5, 15000);
  const s = await (await fetch(`${BASE}/v1/videos/${id}`, { headers: h })).json();
  console.log(s.status);
  if (["completed","succeeded","done"].includes(s.status)) { console.log(s); break; }
  if (["failed","error"].includes(s.status)) { console.log("failed — check the written route terms and statement for any refund", s); break; }
}
