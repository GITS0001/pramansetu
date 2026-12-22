"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Button, Callout, CameraIcon } from "./ui";

export function QrScanner({ onDecoded }: { onDecoded: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let stream: MediaStream | null = null;
    let rafId = 0;
    let cancelled = false;

    async function start() {
      setError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Your browser cannot open the camera here (camera scanning needs HTTPS or localhost). Use the Upload file or Paste text tab instead.",
        );
        setActive(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        const tick = () => {
          if (cancelled) return;
          const canvas = canvasRef.current;
          if (video.readyState === video.HAVE_ENOUGH_DATA && canvas) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const code = jsQR(imgData.data, imgData.width, imgData.height);
              if (code?.data) {
                setActive(false);
                onDecoded(code.data);
                return;
              }
            }
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setError(
          "Camera permission was denied or no camera was found. Allow camera access in your browser, or switch to Upload file or Paste text.",
        );
        setActive(false);
      }
    }

    start();
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [active, onDecoded]);

  return (
    <div className="space-y-4">
      <Callout tone="info" title="Before turning on your camera">
        Your camera feed stays on this device and is never uploaded. Point it at a Pramansetu QR code to check the record automatically.
      </Callout>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant={active ? "secondary" : "primary"}
          onClick={() => setActive((v) => !v)}
        >
          <CameraIcon size={18} />
          <span>{active ? "Stop camera" : "Allow camera and scan QR"}</span>
        </Button>
        <span className="text-sm text-[var(--text-muted)]">Works on HTTPS or localhost.</span>
      </div>

      {error ? <Callout tone="danger">{error}</Callout> : null}

      {active ? (
        <div className="relative max-w-md rounded-[14px] border border-[var(--border-subtle)] overflow-hidden bg-black">
          <video ref={videoRef} className="w-full h-auto" muted playsInline />
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : null}
    </div>
  );
}
