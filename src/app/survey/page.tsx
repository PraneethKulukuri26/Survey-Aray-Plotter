"use client";

import { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { submitSurvey } from "@/lib/api";

function SurveyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const lat = parseFloat(searchParams.get("lat") || "0");
  const lon = parseFloat(searchParams.get("lon") || "0");
  const acc = parseFloat(searchParams.get("acc") || "0");
  const volunteerName = searchParams.get("name") || "";

  const [familyHeadName, setFamilyHeadName] = useState("");
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));

    setPhotos((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);

    // Reset input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!familyHeadName.trim()) {
      setError("Family head name is required");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await submitSurvey(
        {
          latitude: lat,
          longitude: lon,
          gpsAccuracy: acc,
          volunteerName,
          familyHeadName: familyHeadName.trim(),
          notes: notes.trim(),
        },
        photos
      );
      router.push("/success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit survey");
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="text-center py-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-3" style={{
          background: 'rgba(99, 102, 241, 0.15)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          <span className="text-indigo-300 text-sm font-semibold">New Survey</span>
        </div>
        <h2 className="text-xl font-bold text-white">Survey Details</h2>
      </div>

      {/* GPS Info */}
      <div className="glass-card animate-slideUp">
        <div className="flex items-center gap-3 text-sm">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/20">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <p className="text-white/50 text-xs">GPS Location Captured</p>
            <p className="text-white/80 font-mono text-xs">
              {lat.toFixed(6)}, {lon.toFixed(6)} (±{acc.toFixed(1)}m)
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="glass-card-strong space-y-5 animate-slideUp-delay-1">
        {/* Volunteer Name (read-only) */}
        <div>
          <label className="input-label">Volunteer Name</label>
          <div className="input-field bg-white/3 text-white/60 cursor-not-allowed">
            {volunteerName}
          </div>
        </div>

        {/* Family Head Name */}
        <div>
          <label htmlFor="familyHeadName" className="input-label">
            Family Head Name <span className="text-red-400">*</span>
          </label>
          <input
            id="familyHeadName"
            type="text"
            placeholder="Enter family head name"
            value={familyHeadName}
            onChange={(e) => setFamilyHeadName(e.target.value)}
            className="input-field"
          />
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="surveyNotes" className="input-label">
            Notes <span className="text-white/30">(optional)</span>
          </label>
          <textarea
            id="surveyNotes"
            placeholder="Any additional notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="input-field resize-none"
          />
        </div>
      </div>

      {/* Photo Upload */}
      <div className="glass-card-strong space-y-4 animate-slideUp-delay-2">
        <div className="flex items-center justify-between">
          <label className="input-label mb-0">
            Photos <span className="text-white/30">({photos.length} added)</span>
          </label>
        </div>

        {/* Photo Previews */}
        {previews.length > 0 && (
          <div className="photo-grid">
            {previews.map((preview, i) => (
              <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-white/5 group">
                <img
                  src={preview}
                  alt={`Photo ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ opacity: 1 }} // Always show on mobile
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Photo Buttons */}
        <div className="grid grid-cols-2 gap-3">
          {/* Camera capture */}
          <label className="cursor-pointer">
            <div className="flex flex-col items-center justify-center py-4 rounded-xl border-2 border-dashed border-white/10 hover:border-indigo-400/40 transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" className="mb-2">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span className="text-xs text-white/50">Take Photo</span>
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoAdd}
              className="hidden"
            />
          </label>

          {/* File picker */}
          <label className="cursor-pointer">
            <div className="flex flex-col items-center justify-center py-4 rounded-xl border-2 border-dashed border-white/10 hover:border-indigo-400/40 transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2" className="mb-2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              <span className="text-xs text-white/50">Choose File</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoAdd}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="glass-card border-red-500/30 animate-slideUp" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <p className="text-red-300 text-sm text-center">{error}</p>
        </div>
      )}

      {/* Submit */}
      <div className="animate-slideUp-delay-3">
        <button
          id="submitSurveyBtn"
          onClick={handleSubmit}
          disabled={!familyHeadName.trim() || submitting}
          className="btn-primary flex items-center justify-center gap-3"
        >
          {submitting ? (
            <>
              <svg className="w-5 h-5 spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              Submitting...
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Submit Survey
            </>
          )}
        </button>
      </div>

      {/* Cancel */}
      <button onClick={() => router.push("/")} className="btn-outline w-full">
        Cancel
      </button>
    </div>
  );
}

export default function SurveyPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 animate-fadeIn">
        <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full spinner" />
        <p className="text-white/40 text-sm mt-4">Loading...</p>
      </div>
    }>
      <SurveyContent />
    </Suspense>
  );
}
