import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Camera,
  CameraOff,
  CheckCircle,
  ClipboardList,
  Clock,
  FileImage,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "../components/EmptyState";
import { useAuth } from "../hooks/useAuth";
import {
  useMyPrescriptions,
  useSubmitPrescription,
} from "../hooks/usePrescriptions";
import { PrescriptionStatus } from "../types";
import type { Prescription } from "../types";

type CaptureMode = "upload" | "camera";

const STATUS_CONFIG: Record<
  PrescriptionStatus,
  { label: string; className: string; icon: typeof CheckCircle }
> = {
  [PrescriptionStatus.pending]: {
    label: "Pending",
    className: "bg-warning/10 text-warning-foreground border-warning/30",
    icon: Clock,
  },
  [PrescriptionStatus.approved]: {
    label: "Approved",
    className: "bg-secondary/10 text-secondary-foreground border-secondary/30",
    icon: CheckCircle,
  },
  [PrescriptionStatus.rejected]: {
    label: "Rejected",
    className: "bg-destructive/10 text-destructive border-destructive/30",
    icon: X,
  },
};

function formatDate(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ms));
}

function PrescriptionHistoryItem({
  rx,
  index,
}: {
  rx: Prescription;
  index: number;
}) {
  const cfg = STATUS_CONFIG[rx.status];
  const StatusIcon = cfg.icon;
  return (
    <div
      className="px-5 py-4 hover:bg-muted/30 transition-fast"
      data-ocid={`prescriptions.item.${index + 1}`}
    >
      <div className="flex items-start justify-between gap-3 mb-1.5">
        <div className="flex items-center gap-1.5">
          <div className="rounded-full bg-primary/10 p-1">
            <FileImage className="h-3 w-3 text-primary" />
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            #{rx.id.toString().slice(-6)}
          </span>
        </div>
        <Badge
          variant="outline"
          className={`text-xs shrink-0 flex items-center gap-1 ${cfg.className}`}
          data-ocid={`prescriptions.status.${index + 1}`}
        >
          <StatusIcon className="h-3 w-3" />
          {cfg.label}
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground mb-1.5">
        {formatDate(rx.submittedAt)}
      </p>
      {rx.notes && (
        <p className="text-xs text-foreground/80 line-clamp-2 bg-muted/50 rounded-md px-2.5 py-1.5">
          {rx.notes}
        </p>
      )}
    </div>
  );
}

export function ScanPage() {
  const { isAuthenticated, login } = useAuth();
  const { data: prescriptions, isLoading } = useMyPrescriptions();
  const { mutate: submitPrescription, isPending } = useSubmitPrescription();

  const [captureMode, setCaptureMode] = useState<CaptureMode>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // Camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop();
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Camera access denied.";
      setCameraError(msg);
    } finally {
      setCameraLoading(false);
    }
  }, []);

  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "prescription-capture.jpg", {
          type: "image/jpeg",
        });
        setSelectedFile(file);
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        stopCamera();
        setCaptureMode("upload");
      },
      "image/jpeg",
      0.92,
    );
  }, [stopCamera]);

  const applyFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) applyFile(file);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleSwitchMode = async (newMode: CaptureMode) => {
    if (captureMode === "camera") stopCamera();
    handleRemove();
    setCaptureMode(newMode);
    if (newMode === "camera") setTimeout(() => startCamera(), 80);
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    const buf = await selectedFile.arrayBuffer();
    submitPrescription(
      { imageData: new Uint8Array(buf), notes },
      {
        onSuccess: () => {
          toast.success(
            "Prescription submitted! Our pharmacist will review it shortly.",
          );
          handleRemove();
          setNotes("");
        },
        onError: () => toast.error("Failed to submit. Please try again."),
      },
    );
  };

  return (
    <div className="min-h-screen bg-background" data-ocid="scan.page">
      {/* Header zone */}
      <div className="bg-card border-b shadow-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5">
              <FileImage className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-foreground">
                Submit Prescription
              </h1>
              <p className="text-sm text-muted-foreground">
                Upload or capture your prescription — our pharmacist will review
                it promptly
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Page body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {!isAuthenticated ? (
          /* Auth gate */
          <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
            <div className="rounded-2xl bg-primary/10 p-6">
              <Camera className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display font-bold text-xl text-foreground">
                Sign in to submit prescriptions
              </h2>
              <p className="text-sm text-muted-foreground max-w-sm">
                Securely submit prescriptions and track their review status.
              </p>
            </div>
            <Button
              onClick={() => login()}
              className="gap-2"
              data-ocid="scan.login_button"
            >
              Sign in with Internet Identity
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* ── LEFT: Upload / Camera form ── */}
            <div
              className="lg:col-span-3 space-y-5"
              data-ocid="scan.upload.panel"
            >
              {/* Mode selector */}
              <div
                className="flex rounded-xl bg-muted p-1 gap-1"
                data-ocid="scan.mode.tab"
              >
                <button
                  type="button"
                  onClick={() => handleSwitchMode("upload")}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 px-4 text-sm font-medium transition-fast ${
                    captureMode === "upload"
                      ? "bg-card text-foreground shadow-subtle"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="scan.upload_tab"
                >
                  <Upload className="h-4 w-4" />
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode("camera")}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 px-4 text-sm font-medium transition-fast ${
                    captureMode === "camera"
                      ? "bg-card text-foreground shadow-subtle"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="scan.camera_tab"
                >
                  <Camera className="h-4 w-4" />
                  Use Camera
                </button>
              </div>

              {/* ── Upload mode ── */}
              {captureMode === "upload" && (
                <div>
                  {previewUrl ? (
                    <div
                      className="relative rounded-2xl overflow-hidden border-2 border-border shadow-subtle bg-muted"
                      data-ocid="scan.preview"
                    >
                      <img
                        src={previewUrl}
                        alt="Selected prescription"
                        className="w-full object-contain max-h-72"
                      />
                      <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute top-3 right-3 rounded-full bg-card/90 backdrop-blur-sm border border-border p-2 shadow-elevated hover:bg-destructive hover:text-destructive-foreground transition-fast"
                        aria-label="Remove image"
                        data-ocid="scan.remove_button"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-card/90 backdrop-blur-sm border border-border px-3 py-1.5">
                        <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                        <span className="text-xs font-medium text-foreground truncate max-w-48">
                          {selectedFile?.name}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed min-h-56 gap-4 px-6 py-10 cursor-pointer transition-smooth ${
                        isDragging
                          ? "border-primary bg-primary/5 scale-[1.01]"
                          : "border-border hover:border-primary/60 hover:bg-muted/40"
                      }`}
                      data-ocid="scan.dropzone"
                    >
                      <div
                        className={`rounded-2xl p-5 transition-fast ${isDragging ? "bg-primary/10" : "bg-muted"}`}
                      >
                        <Upload
                          className={`h-8 w-8 transition-fast ${isDragging ? "text-primary" : "text-muted-foreground"}`}
                        />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="font-display font-semibold text-foreground">
                          {isDragging
                            ? "Drop it here!"
                            : "Drag & drop or click to upload"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          JPG, PNG, WEBP · up to 10MB
                        </p>
                      </div>
                      <div className="pointer-events-none flex items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-sm">
                        <FileImage className="h-4 w-4" />
                        Browse Files
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleFileInput}
                        data-ocid="scan.file_input"
                      />
                    </button>
                  )}
                </div>
              )}

              {/* ── Camera mode ── */}
              {captureMode === "camera" && (
                <div className="space-y-3">
                  {cameraError ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-destructive/40 bg-destructive/5 min-h-64 gap-3 text-center px-6 py-10">
                      <div className="rounded-2xl bg-destructive/10 p-5">
                        <CameraOff className="h-8 w-8 text-destructive" />
                      </div>
                      <p className="font-display font-semibold text-foreground">
                        Camera error
                      </p>
                      <p className="text-sm text-muted-foreground max-w-xs">
                        {cameraError}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startCamera()}
                        data-ocid="scan.retry_camera_button"
                      >
                        Retry
                      </Button>
                    </div>
                  ) : (
                    <div
                      className="relative rounded-2xl overflow-hidden border-2 border-border bg-black"
                      style={{ minHeight: "280px" }}
                      data-ocid="scan.camera_preview"
                    >
                      <video
                        ref={videoRef}
                        playsInline
                        muted
                        className="w-full object-cover"
                        style={{ minHeight: "280px", maxHeight: "380px" }}
                      />
                      <canvas ref={canvasRef} className="hidden" />

                      {/* Not started overlay */}
                      {!cameraActive && !cameraLoading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70">
                          <div className="rounded-2xl bg-white/10 p-5">
                            <Camera className="h-8 w-8 text-white" />
                          </div>
                          <Button
                            onClick={() => startCamera()}
                            className="gap-2"
                            data-ocid="scan.start_camera_button"
                          >
                            <Camera className="h-4 w-4" />
                            Start Camera
                          </Button>
                        </div>
                      )}

                      {/* Loading overlay */}
                      {cameraLoading && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70">
                          <div className="h-8 w-8 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                          <p className="text-white text-sm">Starting camera…</p>
                        </div>
                      )}

                      {/* Viewfinder corners */}
                      {cameraActive && (
                        <div className="absolute inset-4 pointer-events-none">
                          <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-white/80 rounded-tl-lg" />
                          <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-white/80 rounded-tr-lg" />
                          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-white/80 rounded-bl-lg" />
                          <div className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-white/80 rounded-br-lg" />
                        </div>
                      )}
                    </div>
                  )}

                  {cameraActive && !cameraError && (
                    <div className="flex gap-3">
                      <Button
                        onClick={() => capturePhoto()}
                        disabled={!cameraActive || cameraLoading}
                        className="flex-1 gap-2"
                        data-ocid="scan.capture_button"
                      >
                        <Camera className="h-4 w-4" />
                        Capture Photo
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          stopCamera();
                          setCaptureMode("upload");
                        }}
                        className="gap-2"
                        data-ocid="scan.stop_camera_button"
                      >
                        <X className="h-4 w-4" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <label
                  htmlFor="rx-notes"
                  className="text-sm font-medium text-foreground flex items-center gap-2"
                >
                  <ClipboardList className="h-4 w-4 text-muted-foreground" />
                  Notes for pharmacist
                  <span className="text-muted-foreground font-normal text-xs">
                    (optional)
                  </span>
                </label>
                <Textarea
                  id="rx-notes"
                  placeholder="E.g. urgent refill, allergy to penicillin, preferred generic brand…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="resize-none"
                  data-ocid="scan.notes.textarea"
                />
              </div>

              {/* Submit */}
              <Button
                size="lg"
                className="w-full gap-2 font-semibold"
                onClick={handleSubmit}
                disabled={!selectedFile || isPending}
                data-ocid="scan.submit_button"
              >
                {isPending ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Submit Prescription
                  </>
                )}
              </Button>

              {!selectedFile && (
                <p
                  className="text-center text-xs text-muted-foreground"
                  data-ocid="scan.no_image_hint"
                >
                  Add a prescription image above to enable submission
                </p>
              )}
            </div>

            {/* ── RIGHT: Prescription history ── */}
            <div className="lg:col-span-2" data-ocid="prescriptions.panel">
              <div className="bg-card rounded-2xl border shadow-subtle overflow-hidden sticky top-4">
                {/* Panel header */}
                <div className="px-5 py-4 border-b bg-muted/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4 text-muted-foreground" />
                    <h2 className="font-display font-semibold text-sm text-foreground">
                      My Prescriptions
                    </h2>
                  </div>
                  {prescriptions && prescriptions.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {prescriptions.length}
                    </Badge>
                  )}
                </div>

                {/* Content */}
                <div
                  className="divide-y divide-border max-h-[540px] overflow-y-auto"
                  data-ocid="prescriptions.list"
                >
                  {isLoading ? (
                    <div
                      className="p-4 space-y-3"
                      data-ocid="prescriptions.loading_state"
                    >
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex flex-col gap-2 px-1 py-2">
                          <div className="flex justify-between">
                            <Skeleton className="h-3.5 w-24" />
                            <Skeleton className="h-5 w-16 rounded-full" />
                          </div>
                          <Skeleton className="h-3 w-20" />
                          <Skeleton className="h-8 w-full rounded-md" />
                        </div>
                      ))}
                    </div>
                  ) : !prescriptions || prescriptions.length === 0 ? (
                    <div data-ocid="prescriptions.empty_state">
                      <EmptyState
                        icon={FileImage}
                        title="No prescriptions yet"
                        description="Submit your first prescription and track its review status here."
                      />
                    </div>
                  ) : (
                    prescriptions.map((rx, i) => (
                      <PrescriptionHistoryItem
                        key={rx.id.toString()}
                        rx={rx}
                        index={i}
                      />
                    ))
                  )}
                </div>

                {/* Footer */}
                {prescriptions && prescriptions.length > 0 && (
                  <>
                    <Separator />
                    <div className="px-5 py-3 bg-muted/20">
                      <p className="text-xs text-muted-foreground text-center">
                        Reviews take 24–48 h on business days
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Status legend */}
              <div className="mt-4 rounded-xl border bg-card/60 px-4 py-3 flex flex-wrap gap-x-4 gap-y-2 items-center">
                {Object.entries(STATUS_CONFIG).map(([, cfg]) => (
                  <span
                    key={cfg.label}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.className}`}
                  >
                    <cfg.icon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
