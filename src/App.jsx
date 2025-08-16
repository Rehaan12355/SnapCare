import { useState } from "react";
import CameraPane from "./components/CameraPane.jsx";
import ResultCard from "./components/ResultCard.jsx";
import { predictFromCanvas } from "./lib/ml.js";
import { triageFor } from "./lib/triage.js";

export default function App() {
  const [preds, setPreds] = useState([]);

  async function handleCapture(canvasEl) {
    const results = await predictFromCanvas(canvasEl); // mock now
    setPreds(results);
  }

  const triage = preds[0] ? triageFor(preds[0].label) : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <header className="sticky top-0 bg-white/70 backdrop-blur border-b">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <h1 className="text-xl font-bold">SnapCare (Web MVP)</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 grid gap-6">
        <div className="rounded-2xl border p-4 bg-amber-50 text-amber-900">
          <strong>Educational support only.</strong> Not a medical diagnosis.
        </div>

        <section className="grid lg:grid-cols-2 gap-6">
          <CameraPane onCapture={handleCapture} />
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold mb-2">Results</h2>
            <ResultCard preds={preds} triage={triage} />
          </div>
        </section>
      </main>
    </div>
  );
}