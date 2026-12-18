import { useEffect, useRef, useState } from "react";
import Globe from "react-globe.gl";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { historicalPlaces } from "../data/history.js";

const initialView = { lat: 46, lng: 100, altitude: 1.42 };

const routes = [
  { startLat: 47.9, startLng: 106.9, endLat: 39.6, endLng: 109.8 },
  { startLat: 47.9, startLng: 106.9, endLat: 43.2, endLng: 76.9 },
  { startLat: 47.9, startLng: 106.9, endLat: 53.5, endLng: 108.2 },
];

const xiongnuTerritory = {
  type: "Feature",
  properties: { name: "Approximate Xiongnu sphere of influence, c. 150 BCE" },
  geometry: {
    type: "Polygon",
    coordinates: [[
      [69, 45], [73, 49], [82, 52], [91, 54], [101, 55], [111, 54],
      [119, 51], [124, 47], [123, 43], [119, 40], [115, 36], [109, 34],
      [103, 36], [97, 39], [91, 38], [85, 40], [79, 41], [74, 43], [69, 45],
    ]],
  },
};

export default function GlobeView({ language, onPlaceSelect }) {
  const globeRef = useRef();
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 580, height: 480 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setDimensions({
        width: Math.max(280, Math.floor(entry.contentRect.width)),
        height: Math.max(320, Math.floor(entry.contentRect.height)),
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controls = globeRef.current?.controls();
    if (!controls) return;
    controls.autoRotate = false;
    controls.enableDamping = true;
    controls.minDistance = 150;
    controls.maxDistance = 500;
    globeRef.current.pointOfView(initialView, 1000);
  }, []);

  const adjustZoom = (change) => {
    const currentView = globeRef.current?.pointOfView();
    if (!currentView) return;
    const altitude = Math.min(3.2, Math.max(0.65, currentView.altitude + change));
    globeRef.current.pointOfView({ ...currentView, altitude }, 450);
  };

  const focusPlace = (place) => {
    onPlaceSelect(place);
    globeRef.current?.pointOfView({ lat: place.lat, lng: place.lng, altitude: 0.85 }, 700);
  };

  return (
    <div className="globe-frame" ref={containerRef}>
      <div className="globe-hint">
        <span className="live-dot" />
        {language === "mn" ? "ХҮННҮГИЙН НӨЛӨӨ · МЭӨ 150 ОРЧИМ" : "XIONGNU INFLUENCE · C. 150 BCE"}
      </div>
      <div className="globe-controls" aria-label={language === "mn" ? "Бөмбөрцгийн удирдлага" : "Globe controls"}>
        <button type="button" onClick={() => adjustZoom(-0.3)} aria-label={language === "mn" ? "Ойртуулах" : "Zoom in"} title={language === "mn" ? "Ойртуулах" : "Zoom in"}>
          <Plus size={16} />
        </button>
        <button type="button" onClick={() => adjustZoom(0.3)} aria-label={language === "mn" ? "Холдуулах" : "Zoom out"} title={language === "mn" ? "Холдуулах" : "Zoom out"}>
          <Minus size={16} />
        </button>
        <button type="button" onClick={() => globeRef.current?.pointOfView(initialView, 700)} aria-label={language === "mn" ? "Анхны харагдац руу буцах" : "Reset globe view"} title={language === "mn" ? "Анхны харагдац руу буцах" : "Reset globe view"}>
          <LocateFixed size={15} />
        </button>
      </div>
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="/textures/earth-day.jpg"
        bumpImageUrl="/textures/earth-topology.png"
        showAtmosphere
        atmosphereColor="#d8b879"
        atmosphereAltitude={0.16}
        polygonsData={[xiongnuTerritory]}
        polygonCapColor={() => "rgba(201, 157, 73, 0.22)"}
        polygonSideColor={() => "rgba(201, 157, 73, 0.08)"}
        polygonStrokeColor={() => "rgba(228, 194, 123, 0.88)"}
        polygonAltitude={0.012}
        polygonLabel={() => language === "mn"
          ? "Хүннүгийн нөлөөний хүрээ · ойролцоогоор МЭӨ 150 он"
          : "Approximate Xiongnu sphere of influence · c. 150 BCE"}
        pointsData={historicalPlaces}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={0.012}
        pointRadius="size"
        pointColor={() => "#e0bd7d"}
        pointLabel={(place) => place.name[language]}
        onPointClick={focusPlace}
        arcsData={routes}
        arcColor={() => ["rgba(224,189,125,.8)", "rgba(224,189,125,.08)"]}
        arcDashLength={0.42}
        arcDashGap={0.24}
        arcDashInitialGap={0.2}
        arcDashAnimateTime={3600}
        arcStroke={0.55}
      />
      <div className="globe-controls-note">
        {language === "mn" ? "Чирж эргүүлэх · Гүйлгэж томруулах" : "Drag to rotate · Scroll to zoom"}
      </div>
    </div>
  );
}
