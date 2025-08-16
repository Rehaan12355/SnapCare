export default function ResultCard({ preds = [], triage }) {
  if (!preds.length) {
    return <p className="text-slate-600 text-sm">No predictions yet. Capture or upload an image.</p>;
  }
  const percent = n => Math.round(n * 100);

  return (
    <div className="grid gap-4">
      {preds.map((r, i) => (
        <div key={r.label} className="grid gap-2">
          <div className="flex items-center justify-between">
            <div className="font-medium">{i + 1}. {r.label}</div>
            <div className="text-sm tabular-nums">{percent(r.p)}%</div>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-slate-900" style={{ width: `${percent(r.p)}%` }} />
          </div>
        </div>
      ))}

      {triage && (
        <div className="mt-2 rounded-xl border p-4">
          <div className="text-sm text-slate-600 mb-1">Most similar</div>
          <div className="text-lg font-semibold capitalize">{preds[0]?.label}</div>
          <ul className="list-disc pl-5 text-sm mt-2 text-slate-700">
            {triage.tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
          <div className="mt-3 text-xs text-slate-500">
            Educational info — not a diagnosis. If unsure, seek a clinician.
          </div>
        </div>
      )}
    </div>
  );
}