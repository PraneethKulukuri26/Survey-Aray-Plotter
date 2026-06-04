"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentPosition } from "@/lib/gps";

export default function HomePage() {
  const router = useRouter();
  const [volunteerName, setVolunteerName] = useState("");
  const [gpsStatus, setGpsStatus] = useState<"idle" | "checking" | "ready" | "error">("idle");
  const [gpsMessage, setGpsMessage] = useState("");
  const [radius, setRadius] = useState(10);
  const [loading, setLoading] = useState(false);

  // Retrieve saved volunteer name from sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem("volunteerName");
    if (saved) setVolunteerName(saved);

    const savedRadius = sessionStorage.getItem("searchRadius");
    if (savedRadius) setRadius(parseInt(savedRadius));
  }, []);

  // Test GPS on load
  useEffect(() => {
    setGpsStatus("checking");
    setGpsMessage("Checking GPS availability...");

    getCurrentPosition()
      .then((pos) => {
        setGpsStatus("ready");
        setGpsMessage(`GPS ready • Accuracy: ${pos.accuracy.toFixed(1)}m`);
      })
      .catch((err) => {
        setGpsStatus("error");
        setGpsMessage(err.message);
      });
  }, []);

  const handleCheckHouse = async () => {
    if (!volunteerName.trim()) return;

    setLoading(true);
    sessionStorage.setItem("volunteerName", volunteerName.trim());
    sessionStorage.setItem("searchRadius", radius.toString());

    try {
      const position = await getCurrentPosition();
      const params = new URLSearchParams({
        lat: position.latitude.toString(),
        lon: position.longitude.toString(),
        acc: position.accuracy.toString(),
        radius: radius.toString(),
        name: volunteerName.trim(),
      });
      router.push(`/check?${params.toString()}`);
    } catch (err) {
      setGpsStatus("error");
      setGpsMessage(err instanceof Error ? err.message : "GPS error");
      setLoading(false);
    }
  };

  const gpsIndicator = {
    idle: { color: "bg-white/20", text: "text-white/40" },
    checking: { color: "bg-yellow-400", text: "text-yellow-300" },
    ready: { color: "bg-emerald-400", text: "text-emerald-300" },
    error: { color: "bg-red-400", text: "text-red-300" },
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero Section */}
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 animate-scaleBounce" style={{
          background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
        }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Household Survey</h2>
        <p className="text-white/50 text-sm max-w-xs mx-auto">
          Check if a house has already been surveyed before starting a new one
        </p>
      </div>

      {/* GPS Status */}
      <div className="glass-card animate-slideUp">
        <div className="flex items-center gap-3">
          <div className={`relative w-3 h-3 rounded-full ${gpsIndicator[gpsStatus].color} ${gpsStatus === "checking" ? "gps-pulse" : ""} ${gpsStatus === "ready" ? "gps-pulse" : ""}`}>
          </div>
          <span className={`text-sm font-medium ${gpsIndicator[gpsStatus].text}`}>
            {gpsMessage || "Initializing GPS..."}
          </span>
        </div>
      </div>

      {/* Main Form */}
      <div className="glass-card-strong space-y-5 animate-slideUp-delay-1">
        {/* Volunteer Name */}
        <div>
          <label htmlFor="volunteerName" className="input-label">
            Volunteer Name
          </label>
          <input
            id="volunteerName"
            type="text"
            placeholder="Enter your name"
            value={volunteerName}
            onChange={(e) => setVolunteerName(e.target.value)}
            className="input-field"
            autoComplete="name"
          />
        </div>

        {/* Search Radius */}
        <div>
          <label htmlFor="searchRadius" className="input-label">
            Search Radius: <span className="text-white font-semibold">{radius}m</span>
          </label>
          <input
            id="searchRadius"
            type="range"
            min="5"
            max="50"
            step="1"
            value={radius}
            onChange={(e) => setRadius(parseInt(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #6366f1 ${((radius - 5) / 45) * 100}%, rgba(255,255,255,0.1) ${((radius - 5) / 45) * 100}%)`
            }}
          />
          <div className="flex justify-between text-xs text-white/30 mt-1">
            <span>5m</span>
            <span>50m</span>
          </div>
        </div>

        {/* Check Button */}
        <button
          id="checkHouseBtn"
          onClick={handleCheckHouse}
          disabled={!volunteerName.trim() || gpsStatus === "error" || loading}
          className="btn-primary flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
              </svg>
              Getting Location...
            </>
          ) : (
            <>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              Check House Status
            </>
          )}
        </button>
      </div>

      {/* Info */}
      <div className="animate-slideUp-delay-3 text-center">
        <p className="text-white/25 text-xs">
          This app uses your GPS location to check for nearby surveys
        </p>
      </div>
    </div>
  );
}
