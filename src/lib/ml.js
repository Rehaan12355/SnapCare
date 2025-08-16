import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import "@tensorflow/tfjs-backend-webgpu";
import { INPUT_SIZE, MODEL_URL, LABELS } from "./constants";

let modelPromise;

async function ensureBackend() {
  for (const b of ["webgpu", "webgl", "cpu"]) {
    try { await tf.setBackend(b); await tf.ready(); if (tf.getBackend() === b) break; } catch {}
  }
}

export async function loadModel() {
  if (!modelPromise) {
    await ensureBackend();
    modelPromise = tf.loadGraphModel(MODEL_URL); // expects /public/models/model.json
  }
  return modelPromise;
}

export async function predictFromCanvas(canvas) {
  const model = await loadModel();

  const input = tf.tidy(() =>
    tf.browser.fromPixels(canvas).toFloat().div(255).expandDims(0) // shape [1,224,224,3]
  );

  const logits = model.execute ? model.execute(input) : model.predict(input);
  const probs = await tf.softmax(logits).data();
  tf.dispose([input, logits]);

  // Your model's output dimension MUST equal LABELS.length
  const arr = Array.from(probs).slice(0, LABELS.length);
  return LABELS.map((label, i) => ({ label, p: arr[i] || 0 }))
    .sort((a, b) => b.p - a.p)
    .slice(0, 3);
}