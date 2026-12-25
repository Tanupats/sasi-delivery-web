import { createContext, useContext } from "react";
import { useJsApiLoader } from "@react-google-maps/api";

const GoogleMapsStatusContext = createContext("missing-key");

export function useGoogleMapsStatus() {
  return useContext(GoogleMapsStatusContext);
}

export function GoogleMapsStatus({ className }) {
  const status = useGoogleMapsStatus();

  const message = {
    "missing-key": "กรุณาตั้งค่า VITE_GOOGLE_MAPS_API_KEY ในไฟล์ .env",
    loading: "กำลังโหลด Google Maps...",
    error: "โหลด Google Maps ไม่สำเร็จ กรุณาตรวจสอบ API key, Billing และ Maps JavaScript API",
  }[status];

  return (
    <div className={className} role={status === "error" ? "alert" : "status"}>
      {message}
    </div>
  );
}

function LoadedGoogleMapsProvider({ apiKey, children }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: "google-maps-script",
    googleMapsApiKey: apiKey,
    language: "th",
  });

  const status = loadError ? "error" : isLoaded ? "ready" : "loading";

  return (
    <GoogleMapsStatusContext.Provider value={status}>
      {children}
    </GoogleMapsStatusContext.Provider>
  );
}

export default function GoogleMapsProvider({ children }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return (
      <GoogleMapsStatusContext.Provider value="missing-key">
        {children}
      </GoogleMapsStatusContext.Provider>
    );
  }

  return (
    <LoadedGoogleMapsProvider apiKey={apiKey}>
      {children}
    </LoadedGoogleMapsProvider>
  );
}
