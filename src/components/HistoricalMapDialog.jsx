import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";

const mapImage = "/images/xiongnu-history-map.jpg";
const mapSource = "https://commons.wikimedia.org/wiki/File:The_Hsiung-nu_or_Huns_in_Central_Asia_176_and_128-36_BC.jpg";
const zoomStep = 0.25;
const zoomCap = 4;

export default function HistoricalMapDialog({ language, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [maxZoom, setMaxZoom] = useState(1);
  const viewportRef = useRef(null);
  const imageRef = useRef(null);
  const closeButtonRef = useRef(null);

  const updateMaxZoom = useCallback(() => {
    const viewportWidth = viewportRef.current?.clientWidth;
    const imageWidth = imageRef.current?.naturalWidth;
    const imageHeight = imageRef.current?.naturalHeight;
    if (!viewportWidth || !imageWidth || !imageHeight) return;

    const displayPixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const imageRatio = imageWidth / imageHeight;
    const displayWidthAt100Percent = Math.min(
      viewportWidth,
      window.innerHeight * 0.68 * imageRatio,
    );
    const sourceResolutionZoom = Math.floor(
      (imageWidth / (displayWidthAt100Percent * displayPixelRatio)) / zoomStep,
    ) * zoomStep;
    const nextMaxZoom = Math.max(1, Math.min(zoomCap, sourceResolutionZoom));

    setMaxZoom(nextMaxZoom);
    setZoom((current) => Math.min(current, nextMaxZoom));
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;

    const observer = new ResizeObserver(updateMaxZoom);
    observer.observe(viewport);
    updateMaxZoom();
    return () => observer.disconnect();
  }, [updateMaxZoom]);

  const isMongolian = language === "mn";

  return (
    <div
      className="historical-map-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="historical-map-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="historical-map-title"
      >
        <header className="historical-map-header">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-line" />
              {isMongolian ? "ХҮННҮ · МЭӨ 176 БОЛОН 128–36 ОН" : "XIONGNU · 176 AND 128–36 BCE"}
            </span>
            <h2 id="historical-map-title">
              {isMongolian ? "Хүннүгийн үеийн газрын зураг" : "Xiongnu-era historical map"}
            </h2>
            <p>
              {isMongolian
                ? "МЭӨ 176 болон 128–36 оны газрын зургийг өндөр нягтшилтайгаар үзнэ үү. Хил, тэмдэглэгээ нь тухайн үеийн эх сурвалжийн тайлбар болно."
                : "Inspect high-resolution maps for 176 and 128–36 BCE. Borders and markings reflect historical interpretations."}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            className="historical-map-close"
            type="button"
            onClick={onClose}
            aria-label={isMongolian ? "Газрын зургийг хаах" : "Close historical map"}
          >
            <X size={20} />
          </button>
        </header>
        <div className="historical-map-toolbar">
          <button
            type="button"
            onClick={() => setZoom((current) => Math.min(maxZoom, Number((current + zoomStep).toFixed(2))))}
            disabled={zoom >= maxZoom}
            aria-label={isMongolian ? "Газрын зургийг томруулах" : "Zoom in on map"}
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom((current) => Math.max(1, Number((current - zoomStep).toFixed(2))))}
            disabled={zoom <= 1}
            aria-label={isMongolian ? "Газрын зургийг жижигрүүлэх" : "Zoom out on map"}
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            disabled={zoom === 1}
            aria-label={isMongolian ? "Хэмжээг сэргээх" : "Reset map zoom"}
          >
            <RotateCcw size={15} />
          </button>
          <span>{Math.round(zoom * 100)}% / {Math.round(maxZoom * 100)}%</span>
          <Maximize2 size={15} aria-hidden="true" />
        </div>
        <div className="historical-map-viewport" ref={viewportRef}>
          <img
            ref={imageRef}
            src={mapImage}
            onLoad={updateMaxZoom}
            alt={isMongolian
              ? "МЭӨ 176 болон 128–36 оны Хүннүгийн үеийн газрын зургийн өндөр нягтшилтай эх зураг"
              : "High-resolution historical maps of the Xiongnu era, 176 and 128–36 BCE"}
            style={{ width: `${zoom * 100}%`, maxHeight: zoom === 1 ? "68vh" : "none" }}
          />
        </div>
        <footer className="historical-map-footer">
          <span>
            {isMongolian ? "Эх сурвалж: Albert Herrmann, Georg Westermann · нийтийн домэйн" : "Source: Albert Herrmann, Georg Westermann · Public domain"}
          </span>
          <a href={mapSource} target="_blank" rel="noreferrer">
            {isMongolian ? "Зургийн мэдээлэл" : "Image details"}
          </a>
        </footer>
      </section>
    </div>
  );
}
