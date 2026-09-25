"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, RefreshCcw, Check, Upload, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";

export type VerificationData = {
  idFront: string;
  idBack: string;
  selfie: string;
  instagram: string;
  phone: string;
};

export function CameraCapture({
  onCapture,
  overlayRect = false,
  label,
  allowUpload = true,
}: {
  onCapture: (dataUrl: string) => void;
  overlayRect?: boolean;
  label: string;
  allowUpload?: boolean;
}) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: overlayRect ? "environment" : "user" },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch {
      setError(allowUpload ? "Camera access unavailable. You can upload an image file instead." : "Camera access unavailable. Please grant camera permissions to take a live selfie.");
    }
  };

  const takePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        onCapture(canvas.toDataURL("image/jpeg", 0.85));
      }
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onCapture(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!stream) {
    return (
      <div className="space-y-3">
        {error && (
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl text-xs">{error}</div>
        )}
        <div className="w-full h-56 bg-secondary/60 rounded-2xl flex flex-col items-center justify-center border-2 border-dashed border-primary/20 p-4 text-center space-y-3">
          <Camera className="w-10 h-10 text-primary/50" />
          <p className="text-xs text-foreground/60">
            {allowUpload
              ? "Capture with camera or select a photo from your device"
              : "Capture a live selfie with your camera"}
          </p>
          <div className="flex gap-2">
            <Button onClick={startCamera} size="sm" variant={allowUpload ? "outline" : "default"} className="text-xs">
              <Camera className="w-3.5 h-3.5 mr-1.5" /> Start Camera
            </Button>
            {allowUpload && (
              <Button onClick={() => fileInputRef.current?.click()} size="sm" className="text-xs">
                <Upload className="w-3.5 h-3.5 mr-1.5" /> Upload File
              </Button>
            )}
          </div>
          {allowUpload && (
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-64 bg-black rounded-2xl overflow-hidden shadow-inner">
      <video ref={videoRef} autoPlay playsInline className="object-cover w-full h-full" />
      {overlayRect && (
        <div className="absolute inset-0 pointer-events-none p-4 flex items-center justify-center">
          <div className="w-[85%] h-[65%] border-2 border-primary/60 rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] flex items-end justify-center pb-2">
            <span className="text-[10px] text-white/80 bg-black/60 px-2 py-0.5 rounded-full">
              Fit ID card inside box
            </span>
          </div>
        </div>
      )}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 items-center">
        <Button
          onClick={takePhoto}
          className="rounded-full w-14 h-14 p-0 bg-primary border-4 border-white shadow-xl hover:scale-105 transition-transform"
        >
          <span className="sr-only">Take Photo</span>
        </Button>
        <Button
          onClick={stopCamera}
          variant="secondary"
          size="sm"
          className="absolute right-4 text-xs"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function VerificationFlow({
  onComplete,
  onBack,
  accountPhone,
}: {
  onComplete: (data: VerificationData) => void;
  onBack: () => void;
  accountPhone?: string;
}) {
  const [step, setStep] = useState<"front" | "back" | "selfie" | "instagram">("front");

  const [idFront, setIdFront] = useState<string | null>(null);
  const [idBack, setIdBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [instagram, setInstagram] = useState("");

  const handleNext = () => {
    if (step === "front" && idFront) setStep("back");
    else if (step === "back" && idBack) setStep("selfie");
    else if (step === "selfie" && selfie) setStep("instagram");
    else if (step === "instagram" && instagram.trim() && idFront && idBack && selfie) {
      onComplete({
        idFront,
        idBack,
        selfie,
        instagram: instagram.trim().replace(/^@/, ""),
        phone: accountPhone?.trim() || "",
      });
    }
  };

  const renderCaptureStep = (
    currentId: string | null,
    setId: (val: string | null) => void,
    title: string,
    desc: string,
    needsRect: boolean,
    allowUpload: boolean = true
  ) => {
    if (currentId) {
      return (
        <div className="space-y-4">
          <div className="relative w-full h-64 rounded-2xl overflow-hidden border border-primary/20 bg-black">
            <img src={currentId} alt={title} className="w-full h-full object-contain" />
          </div>
          <p className="text-xs text-center text-foreground/60 italic">
            Make sure your details are clear and legible.
          </p>
          <div className="flex gap-4">
            <Button onClick={() => setId(null)} variant="outline" className="flex-1" size="lg">
              <RefreshCcw className="w-4 h-4 mr-2" /> Retake
            </Button>
            <Button onClick={handleNext} className="flex-1" size="lg">
              <Check className="w-4 h-4 mr-2" /> Looks Good
            </Button>
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-4">
        <div className="bg-primary/10 p-4 rounded-2xl border border-primary/15">
          <h3 className="font-semibold text-primary mb-1">{title}</h3>
          <p className="text-xs text-foreground/80 leading-relaxed">{desc}</p>
        </div>
        <CameraCapture onCapture={setId} overlayRect={needsRect} label={title} allowUpload={allowUpload} />
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full space-y-6 overflow-y-auto pb-4">
      <div>
        <h2 className="text-3xl font-bold font-serif text-primary">Verify You&apos;re Real</h2>
        <p className="text-xs text-foreground/60 mt-1">
          One-time check to keep our community safe and verified.
        </p>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2">
        {(["front", "back", "selfie", "instagram"] as const).map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-all ${
              s === step
                ? "gradient-brand"
                : ["front", "back", "selfie", "instagram"].indexOf(s) <
                  ["front", "back", "selfie", "instagram"].indexOf(step)
                ? "bg-primary/60"
                : "bg-secondary"
            }`}
          />
        ))}
      </div>

      {step === "front" &&
        renderCaptureStep(
          idFront,
          setIdFront,
          "Front of Sutherland ID",
          "Capture the front of your Sutherland ID card clearly. Frame it inside the box.",
          true,
          true
        )}
      {step === "back" &&
        renderCaptureStep(
          idBack,
          setIdBack,
          "Back of Sutherland ID",
          "Capture the back of your ID card showing your employee details.",
          true,
          true
        )}
      {step === "selfie" &&
        renderCaptureStep(
          selfie,
          setSelfie,
          "Live Selfie",
          "Take a clear selfie right now so we can match your face with the ID photo.",
          false,
          false
        )}

      {step === "instagram" && (
        <div className="space-y-6">
          <div className="bg-primary/10 p-4 rounded-2xl border border-primary/15 space-y-2">
            <h3 className="font-semibold text-primary">Instagram Handle</h3>
            <p className="text-xs text-foreground/80 leading-relaxed">
              Used strictly by our moderators to double-check your identity. It will{" "}
              <strong>never</strong> appear on your public profile.
            </p>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Instagram @handle</label>
            <Input
              placeholder="@yourhandle"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && instagram.trim() && handleNext()}
              className="text-base"
              autoFocus
            />
          </div>
          <div className="flex gap-4 pt-2">
            <Button onClick={() => setStep("selfie")} variant="outline" className="flex-1" size="lg">
              Back
            </Button>
            <Button onClick={handleNext} disabled={!instagram.trim()} className="flex-[2]" size="lg">
              Submit for Review
            </Button>
          </div>
        </div>
      )}

      {step === "front" && (
        <div className="mt-auto pt-6">
          <Button onClick={onBack} variant="ghost" className="w-full">
            Back to Basics
          </Button>
        </div>
      )}
    </div>
  );
}
