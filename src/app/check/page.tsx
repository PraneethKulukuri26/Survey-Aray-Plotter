"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { checkHouseStatus } from "@/lib/api";
import { NearbyCheckResult } from "@/types";
import ImageLightbox from "@/components/ImageLightbox";

function CheckContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const lat = parseFloat(searchParams.get("lat") || "0");
  const lon = parseFloat(searchParams.get("lon") || "0");
  const acc = parseFloat(searchParams.get("acc") || "0");
  const radius = parseInt(searchParams.get("radius") || "10");
  const name = searchParams.get("name") || "";

  const [status, setStatus] = useState<"loading" | "found" | "not_found" | "error">("loading");
  const [result, setResult] = useState<NearbyCheckResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!lat && !lon) {
      router.push("/");
      return;
    }

    checkHouseStatus(lat, lon, radius)
      .then((data) => {
        setResult(data);
        setStatus(data.exists ? "found" : "not_found");
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setStatus("error");
      });
  }, [lat, lon, radius, router]);

  const handleNewSurvey = () => {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lon: lon.toString(),
      acc: acc.toString(),
      name,
    });
    router.push(`/survey?${params.toString()}`);
  };

  // Loading state
  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fadeIn">
        <div className="relative w-24 h-24 mb-8">
          {/* Radar animation */}
          <div className="absolute inset-0 rounded-full border-2 border-indigo-400/30" />
          <div className="absolute inset-2 rounded-full border-2 border-indigo-400/20" />
          <div className="absolute inset-4 rounded-full border-2 border-indigo-400/10" />
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div className="w-full h-full origin-center" style={{
              background: 'conic-gradient(from 0deg, transparent 0%, rgba(99,102,241,0.3) 30%, transparent 40%)',
              animation: 'spin 2s linear infinite',
            }} />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-indigo-400 gps-pulse" />
          </div>
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">Scanning Nearby...</h3>
        <p className="text-white/40 text-sm">Searching for surveys within {radius}m</p>
      </div>
    );
  }

  // Error state
  if (status === "error") {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="glass-card text-center py-10">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-red-300 mb-2">Connection Error</h3>
          <p className="text-white/40 text-sm mb-6">{errorMsg}</p>
          <button onClick={() => router.push("/")} className="btn-outline max-w-xs mx-auto">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Survey found — asking for confirmation
  if (status === "found" && result?.survey && confirmed === null) {
    return (
      <div className="space-y-5 animate-fadeIn">
        {/* Found badge */}
        <div className="glass-card-strong text-center animate-slideUp">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4" style={{
            background: 'rgba(251, 191, 36, 0.15)',
            border: '1px solid rgba(251, 191, 36, 0.3)',
          }}>
            <div className="w-2 h-2 rounded-full bg-yellow-400" />
            <span className="text-yellow-300 text-sm font-semibold">Nearby Survey Found</span>
          </div>

          <div className="flex items-center justify-center gap-2 mb-1">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-2xl font-bold text-white">{result.distance}m</span>
            <span className="text-white/40 text-sm">away</span>
          </div>
        </div>

        {/* Survey details */}
        <div className="glass-card space-y-4 animate-slideUp-delay-1">
          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">Survey Details</h3>

          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-white/50 text-sm">Surveyed By</span>
              <span className="text-white font-medium">{result.survey.volunteerName || "Unknown"}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-white/50 text-sm">Family Head</span>
              <span className="text-white font-medium">{result.survey.familyHeadName || "Unknown"}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-white/50 text-sm">Survey Date</span>
              <span className="text-white font-medium">
                {result.survey.surveyedAt
                  ? new Date(result.survey.surveyedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "Unknown"}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-white/50 text-sm">Distance</span>
              <span className="font-semibold" style={{
                color: (result.distance || 0) <= 5 ? '#4ade80' : '#fbbf24'
              }}>
                {result.distance}m
              </span>
            </div>
          </div>
        </div>

        {/* Photos */}
        {result.photos && result.photos.length > 0 && (
          <div className="glass-card animate-slideUp-delay-2">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Survey Photos</h3>
            <p className="text-white/30 text-xs mb-3">Tap a photo to expand</p>
            <div className="photo-grid">
              {result.photos.map((photo, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg overflow-hidden bg-white/5 cursor-pointer"
                  style={{ transition: 'transform 0.2s' }}
                  onClick={() => setLightboxUrl(photo.url)}
                  onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                  onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                >
                  <img
                    src={photo.url}
                    alt={`Survey photo ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lightbox */}
        {lightboxUrl && (
          <ImageLightbox
            src={lightboxUrl}
            alt="Survey photo"
            onClose={() => setLightboxUrl(null)}
          />
        )}

        {/* Confirmation */}
        <div className="glass-card-strong animate-slideUp-delay-3">
          <h3 className="text-center text-lg font-semibold text-white mb-5">
            Is this the same house?
          </h3>
          <div className="flex gap-3">
            <button
              id="confirmYesBtn"
              onClick={() => setConfirmed(true)}
              className="btn-danger flex-1"
            >
              YES
            </button>
            <button
              id="confirmNoBtn"
              onClick={() => setConfirmed(false)}
              className="btn-success flex-1"
            >
              NO
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Confirmed YES — same house, stop survey
  if (confirmed === true) {
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
        <div className="glass-card-strong text-center max-w-sm w-full">
          <div className="w-20 h-20 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-5 animate-scaleBounce">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-yellow-300 mb-2">Survey Already Completed</h3>
          <p className="text-white/40 text-sm mb-8">
            This house has already been surveyed. No need to survey again.
          </p>
          <button onClick={() => router.push("/")} className="btn-primary">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // Confirmed NO — different house, or no survey found
  if (confirmed === false || status === "not_found") {
    if (status === "not_found") {
      return (
        <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
          <div className="glass-card-strong text-center max-w-sm w-full">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-5 animate-scaleBounce">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-emerald-300 mb-2">No Survey Found Nearby</h3>
            <p className="text-white/40 text-sm mb-8">
              No existing survey within {radius}m. You can proceed with a new survey.
            </p>
            <button onClick={handleNewSurvey} className="btn-success">
              Start New Survey
            </button>
          </div>
        </div>
      );
    }

    // Confirmed it's a different house
    return (
      <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
        <div className="glass-card-strong text-center max-w-sm w-full">
          <div className="w-20 h-20 rounded-full bg-indigo-500/20 flex items-center justify-center mx-auto mb-5 animate-scaleBounce">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Different House</h3>
          <p className="text-white/40 text-sm mb-8">
            This is a different house. Please proceed with the new survey.
          </p>
          <button onClick={handleNewSurvey} className="btn-success">
            Start New Survey
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default function CheckPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 animate-fadeIn">
        <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full spinner" />
        <p className="text-white/40 text-sm mt-4">Loading...</p>
      </div>
    }>
      <CheckContent />
    </Suspense>
  );
}
