import { NextRequest, NextResponse } from "next/server";


const CUTTLY = "https://cutt.ly/api/api.php";


function ymd(d: Date) { return d.toISOString().slice(0,10); }
function addDays(d: Date, n: number) { const c = new Date(d); c.setUTCDate(c.getUTCDate()+n); return c; }


async function getClicks(shortUrl: string, from?: string, to?: string) {
const params = new URLSearchParams({ key: process.env.CUTTLY_API_KEY!, stats: shortUrl });
if (from) params.set("date_from", from);
if (to) params.set("date_to", to);
const res = await fetch(`${CUTTLY}?${params.toString()}`, { next: { revalidate: 300 } });
const json = await res.json().catch(()=>({}));
// Cuttly returns { status:1, stats:{ clicks, title, fullLink, shortLink, ... } }
const ok = json?.status === 1 && json?.stats;
return ok ? json.stats : null;
}


export async function GET(req: NextRequest) {
const url = new URL(req.url);
const codesCsv = process.env.LINK_CODES || url.searchParams.get("codes") || ""; // allow query override
const codes = codesCsv.split(",").map(s=>s.trim()).filter(Boolean);
if (!codes.length) return NextResponse.json({ error: "No link codes provided" }, { status: 400 });


// Build full short URLs: https://cutt.ly/{code}
const shorts = codes.map(c => `https://cutt.ly/${c}`);


const today = new Date(); // UTC; if you need Asia/Bishkek, shift here or pass from client
const dFrom = ymd(today);
const wFrom = ymd(addDays(today, -6));
const mFrom = ymd(addDays(today, -29));
const to = ymd(today);


const out: any = {};
for (const s of shorts) {
const [todayStats, weekStats, monthStats, lifeStats] = await Promise.all([
getClicks(s, dFrom, to),
getClicks(s, wFrom, to),
getClicks(s, mFrom, to),
getClicks(s)
]);
out[s] = {
meta: {
title: todayStats?.title || weekStats?.title || monthStats?.title || lifeStats?.title,
fullLink: todayStats?.fullLink || lifeStats?.fullLink,
shortLink: todayStats?.shortLink || s,
},
totals: {
daily: todayStats?.clicks ?? 0,
weekly: weekStats?.clicks ?? 0,
monthly: monthStats?.clicks ?? 0,
lifetime: lifeStats?.clicks ?? 0,
},
// show a quick snapshot breakdown from the widest window we fetched
breakdown: {
refs: monthStats?.refs?.ref || [],
countries: monthStats?.devices?.geo || [],
}
};
}


return NextResponse.json(out);
}