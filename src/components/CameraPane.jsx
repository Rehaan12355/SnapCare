import { useEffect, useRef, useState } from "react";

export default function CameraPane({ onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [error, setError] = useState("");
  const [hasStream, setHasStream] = useState(false);
  const [photoURL, setPhotoURL] = useState(""); // preview of the still image

  async function startCamera() {
    setError("");
    setPhotoURL("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setHasStream(true);
      }
    } catch (e) {
      console.error(e);
      setError("Camera access failed. Use Take Photo (upload) or check permissions.");
      setHasStream(false);
    }
  }

  function stopCamera() {
    const v = videoRef.current;
    if (v?.srcObject) {
      v.srcObject.getTracks().forEach(t => t.stop());
      v.srcObject = null;
    }
    setHasStream(false);
  }

  function squareDrawToCanvas(sourceWidth, sourceHeight, draw) {
    // Helper for square center-crop to 224x224
    const c = canvasRef.current;
    const size = 224;
    c.width = size; c.height = size;

    const side = Math.min(sourceWidth, sourceHeight);
    const sx = (sourceWidth - side) / 2;
    const sy = (sourceHeight - side) / 2;

    const ctx = c.getContext("2d");
    draw(ctx, sx, sy, side, side, size, size);
  }

  async function takePhotoFromVideo() {
    const v = videoRef.current;
    if (!v) return;

    squareDrawToCanvas(v.videoWidth, v.videoHeight, (ctx, sx, sy, sw, sh, dw, dh) => {
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, dw, dh);
    });

    // show still image preview
    const url = canvasRef.current.toDataURL("image/png");
    setPhotoURL(url);

    // trigger inference upstream (mock now)
    onCapture?.(canvasRef.current);
  }

  function onUploadFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      squareDrawToCanvas(img.width, img.height, (ctx, sx, sy, sw, sh, dw, dh) => {
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      });
      setPhotoURL(canvasRef.current.toDataURL("image/png"));
      onCapture?.(canvasRef.current);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  useEffect(() => () => stopCamera(), []);

  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold mb-2">Take a picture</h2>

      <div className="flex flex-wrap gap-2 mb-3">
        <button onClick={startCamera} className="px-3 py-2 rounded-xl bg-slate-900 text-white">Start Camera</button>
        <button onClick={takePhotoFromVideo} disabled={!hasStream} className="px-3 py-2 rounded-xl bg-slate-700 text-white disabled:opacity-50">
          Take Photo
        </button>
        <button onClick={stopCamera} className="px-3 py-2 rounded-xl bg-slate-200">Stop</button>

        {/* Mobile-friendly: opens the phone camera to take a picture */}
        <label className="px-3 py-2 rounded-xl bg-slate-900 text-white cursor-pointer">
          Use Phone Camera
          <input type="file" accept="image/*" capture="environment" onChange={onUploadFile} className="hidden" />
        </label>
      </div>

      {/* Live preview */}
      <video ref={videoRef} className="w-full rounded-xl bg-black/5 mb-3" playsInline muted />

      {/* Captured still preview */}
      {photoURL && (
        <div className="grid gap-2">
          <div className="text-sm text-slate-600">Captured photo:</div>
          <img src={photoURL} alt="Captured" className="w-full rounded-xl border" />
        </div>
      )}

      {error && <div className="mt-3 rounded-xl border border-red-200 bg-red-50 text-red-800 p-3 text-sm">{error}</div>}

      {/* Hidden canvas used for model input */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}