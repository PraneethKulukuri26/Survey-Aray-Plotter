"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Survey } from "@/types";

// Fix Leaflet's default icon paths not working in Next.js/Webpack
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewerProps {
  surveys: Survey[];
  onPhotoClick: (url: string) => void;
}

// Helper to auto-fit the map to all markers
function MapBounds({ surveys }: { surveys: Survey[] }) {
  const map = useMap();

  useEffect(() => {
    if (surveys.length > 0) {
      const bounds = L.latLngBounds(
        surveys.map((s) => [Number(s.latitude), Number(s.longitude)])
      );
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
    }
  }, [surveys, map]);

  return null;
}

export default function MapViewer({ surveys, onPhotoClick }: MapViewerProps) {
  // Center defaults to a general location if no surveys exist, else it calculates later in MapBounds
  const defaultCenter: [number, number] = [20.5937, 78.9629]; // India

  if (!surveys) return null;

  return (
    <div className="w-full h-[60vh] rounded-lg overflow-hidden border border-white/20 shadow-2xl relative z-10">
      <MapContainer
        center={surveys.length > 0 ? [Number(surveys[0].latitude), Number(surveys[0].longitude)] : defaultCenter}
        zoom={surveys.length > 0 ? 15 : 5}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {surveys.map((survey) => (
          <Marker
            key={survey.id}
            position={[Number(survey.latitude), Number(survey.longitude)]}
          >
            <Popup className="custom-popup">
              <div className="p-1 min-w-[200px]">
                <h3 className="font-bold text-gray-900 border-b pb-2 mb-2">
                  Survey #{survey.id}
                </h3>
                
                <div className="text-sm text-gray-700 space-y-1 mb-3">
                  <p><strong>Volunteer:</strong> {survey.volunteer_name}</p>
                  <p><strong>Family Head:</strong> {survey.family_head_name}</p>
                  <p><strong>Date:</strong> {new Date(survey.surveyed_at).toLocaleDateString()}</p>
                  <p><strong>Accuracy:</strong> ±{Math.round(Number(survey.gps_accuracy || 0))}m</p>
                </div>

                {survey.photos && survey.photos.length > 0 ? (
                  <div className="grid grid-cols-3 gap-1 mt-2">
                    {survey.photos.map((photo, i) => (
                      <div 
                        key={i} 
                        className="aspect-square cursor-pointer overflow-hidden rounded border border-gray-200"
                        onClick={() => onPhotoClick(photo.url)}
                      >
                        <img 
                          src={photo.url} 
                          alt="House" 
                          className="w-full h-full object-cover hover:scale-110 transition-transform" 
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No photos available</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        <MapBounds surveys={surveys} />
      </MapContainer>
      
      {/* Small custom CSS for leaflet popup to make it look a bit cleaner */}
      <style jsx global>{`
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
        }
        .leaflet-popup-content {
          margin: 12px;
        }
      `}</style>
    </div>
  );
}
