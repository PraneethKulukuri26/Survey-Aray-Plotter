"use client";

import { useState, useEffect } from "react";
import { getAllSurveys } from "@/lib/api";
import { Survey } from "@/types";
import ImageLightbox from "@/components/ImageLightbox";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// Dynamically import the map to avoid Server-Side Rendering (SSR) issues with Leaflet
const MapViewer = dynamic(() => import("@/components/MapViewer"), { ssr: false });

export default function AdminDashboard() {
  const router = useRouter();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "map">("list");

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      const data = await getAllSurveys();
      if (data.success && data.surveys) {
        setSurveys(data.surveys);
      } else {
        setError(data.error || "Failed to load surveys");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-white/50 text-sm">Overview of all submitted household surveys</p>
        </div>
        <div className="flex gap-3">
          <div className="flex p-1 bg-white/5 rounded-lg border border-white/10">
            <button
              onClick={() => setViewMode("list")}
              className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === "list" ? "bg-indigo-500 text-white shadow-lg" : "text-white/50 hover:text-white"
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === "map" ? "bg-indigo-500 text-white shadow-lg" : "text-white/50 hover:text-white"
              }`}
            >
              Map
            </button>
          </div>
          <button 
            onClick={() => router.push("/")}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition-colors border border-white/10"
          >
            Back to Home
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full spinner" />
        </div>
      ) : error ? (
        <div className="glass-card text-center py-10">
          <p className="text-red-400">{error}</p>
          <button onClick={fetchSurveys} className="mt-4 px-4 py-2 bg-white/10 rounded-lg text-white text-sm">
            Try Again
          </button>
        </div>
      ) : viewMode === "map" ? (
        <div className="animate-fadeIn">
          <MapViewer surveys={surveys} onPhotoClick={setLightboxUrl} />
        </div>
      ) : (
        <div className="glass-card overflow-hidden !p-0 animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-white/80">
              <thead className="bg-white/5 text-white/50 uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 font-medium">ID</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Volunteer</th>
                  <th className="px-6 py-4 font-medium">Family Head</th>
                  <th className="px-6 py-4 font-medium">Location</th>
                  <th className="px-6 py-4 font-medium text-center">Photos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {surveys.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-white/40">
                      No surveys have been submitted yet.
                    </td>
                  </tr>
                ) : (
                  surveys.map((survey) => (
                    <tr key={survey.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs">#{survey.id}</td>
                      <td className="px-6 py-4">
                        {new Date(survey.surveyed_at).toLocaleString("en-IN", {
                          day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
                        })}
                      </td>
                      <td className="px-6 py-4 font-medium">{survey.volunteer_name}</td>
                      <td className="px-6 py-4">{survey.family_head_name}</td>
                      <td className="px-6 py-4">
                        <div className="text-xs space-y-1">
                          <div>Lat: {Number(survey.latitude).toFixed(5)}</div>
                          <div>Lon: {Number(survey.longitude).toFixed(5)}</div>
                          {survey.gps_accuracy && (
                            <div className="text-white/40">Acc: ±{Math.round(Number(survey.gps_accuracy))}m</div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {survey.photos && survey.photos.length > 0 ? (
                          <div className="flex justify-center gap-2">
                            {survey.photos.map((photo, i) => (
                              <div 
                                key={i}
                                className="w-10 h-10 rounded overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-all"
                                onClick={() => setLightboxUrl(photo.url)}
                              >
                                <img src={photo.url} alt="Survey" className="w-full h-full object-cover" />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-white/30 flex justify-center text-xs">No photos</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lightbox for viewing photos */}
      {lightboxUrl && (
        <ImageLightbox
          src={lightboxUrl}
          alt="Survey photo"
          onClose={() => setLightboxUrl(null)}
        />
      )}
    </div>
  );
}
