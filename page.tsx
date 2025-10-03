"use client";


<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
{Object.values(data).length === 0 && <p className="opacity-80">Enter codes above to load data…</p>}
{Object.entries(data).map(([short, entry]: any) => (
<div key={short} className="bg-white/10 border border-white/20 rounded-2xl p-6 space-y-4">
<div>
<h2 className="text-xl font-bold">{entry.meta?.title || entry.meta?.shortLink}</h2>
<a className="text-amber-300 text-sm break-all" href={entry.meta?.fullLink} target="_blank" rel="noreferrer">{entry.meta?.fullLink}</a>
</div>


{/* KPI row */}
<div className="grid grid-cols-4 gap-3 text-center">
<Kpi label="Today" value={entry.totals?.daily} />
<Kpi label="7 days" value={entry.totals?.weekly} />
<Kpi label="30 days" value={entry.totals?.monthly} />
<Kpi label="Lifetime" value={entry.totals?.lifetime} />
</div>


{/* Bar chart */}
<div className="h-64">
<ResponsiveContainer width="100%" height="100%">
<BarChart data={[
{ name: "Today", Clicks: entry.totals?.daily },
{ name: "7 days", Clicks: entry.totals?.weekly },
{ name: "30 days", Clicks: entry.totals?.monthly }
]}>
<CartesianGrid strokeDasharray="3 3" />
<XAxis dataKey="name" />
<YAxis />
<Tooltip />
<Legend />
<Bar dataKey="Clicks" />
</BarChart>
</ResponsiveContainer>
</div>


{/* Simple breakdowns */}
<div className="grid grid-cols-2 gap-4 text-sm">
<List title="Top Referrers" items={(entry.breakdown?.refs||[]).slice(0,5).map((r:any)=>({label:r.link, value:r.clicks}))} />
<List title="Top Countries" items={(entry.breakdown?.countries||[]).slice(0,5).map((c:any)=>({label:c.tag, value:c.clicks}))} />
</div>
</div>
))}
</div>
</div>
);
}


function Kpi({ label, value }: { label: string; value: number }) {
return (
<div className="rounded-xl p-3 bg-black/30 border border-white/10">
<div className="text-xs opacity-70">{label}</div>
<div className="text-2xl font-extrabold">{Number(value||0).toLocaleString()}</div>
</div>
);
}


function List({ title, items }: { title: string; items: {label:string, value:number}[] }) {
return (
<div>
<div className="font-semibold mb-2">{title}</div>
<ul className="space-y-1">
{items.length ? items.map((x,i)=>(
<li key={i} className="flex justify-between gap-2"><span className="truncate">{x.label}</span><span className="opacity-80">{x.value}</span></li>
)) : <li className="opacity-70">No data</li>}
</ul>
</div>
);
}