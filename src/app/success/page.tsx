"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SuccessPage() {
  const router = useRouter();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fadeIn">
      {/* Success animation */}
      <div className="mb-8">
        <div className="relative w-28 h-28">
          {/* Outer ring */}
          <svg className="w-full h-full animate-scaleBounce" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(34, 197, 94, 0.2)"
              strokeWidth="3"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="rgba(34, 197, 94, 0.1)"
              stroke="#22c55e"
              strokeWidth="3"
              strokeDasharray="283"
              strokeDashoffset="0"
              strokeLinecap="round"
              style={{
                transition: 'stroke-dashoffset 1s ease-out',
              }}
            />
            {/* Checkmark */}
            <polyline
              points="30,52 45,65 70,38"
              fill="none"
              stroke="#4ade80"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="checkmark-animate"
            />
          </svg>
        </div>
      </div>

      {showContent && (
        <div className="glass-card-strong text-center max-w-sm w-full animate-slideUp">
          <h2 className="text-2xl font-bold text-emerald-300 mb-3">
            Survey Submitted!
          </h2>
          <p className="text-white/50 text-sm mb-2">
            The survey has been successfully recorded.
          </p>
          <p className="text-white/30 text-xs mb-8">
            GPS location, photos, and details have been saved.
          </p>

          <div className="space-y-3">
            <button
              id="newSurveyBtn"
              onClick={() => router.push("/")}
              className="btn-primary"
            >
              <span className="flex items-center justify-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Start New Survey
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Decorative particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full"
            style={{
              background: i % 2 === 0 ? '#4ade80' : '#22c55e',
              left: `${20 + i * 12}%`,
              top: `${30 + (i % 3) * 20}%`,
              opacity: 0.15,
              animation: `fadeIn ${1 + i * 0.2}s ease-out`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
