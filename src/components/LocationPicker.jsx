import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

import "leaflet/dist/leaflet.css";
import { Row, Col, Button } from "react-bootstrap";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { MapPin } from "lucide-react";

const locationIcon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// 📍 ค่าเริ่มต้นกรณีไม่สามารถหาตำแหน่งปัจจุบันได้
const DEFAULT_POSITION = [13.7563, 100.5018];

function getStoredLocation() {
  const lat = localStorage.getItem("lat");
  const lng = localStorage.getItem("lng");

  if (lat === null || lng === null || lat.trim() === "" || lng.trim() === "") {
    return null;
  }

  const coordinates = { lat: Number(lat), lng: Number(lng) };
  return Number.isFinite(coordinates.lat) && Number.isFinite(coordinates.lng)
    ? coordinates
    : null;
}

// ------------------------------
// Component สำหรับเลือกตำแหน่ง
// ------------------------------
function LocationPicker({ location, setLocation }) {
  // 🖱️ คลิกแผนที่เพื่อเลือกตำแหน่งเอง
  useMapEvents({
    click(e) {
      setLocation({
        lat: e.latlng.lat,
        lng: e.latlng.lng,
      });
    },
  });

  return location ? (
    <Marker position={[location.lat, location.lng]} icon={locationIcon} />
  ) : null;
}

// ------------------------------
// Component สำหรับเลื่อนแผนที่
// ไปยังตำแหน่งปัจจุบัน
// ------------------------------
function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 18);
    }
  }, [position, map]);

  return null;
}

export default function DeliveryLocationMap({ getAddress }) {
  const [location, setLocation] = useState(getStoredLocation);
  const [locationResolved, setLocationResolved] = useState(() =>
    Boolean(getStoredLocation()),
  );
  const [isLocating, setIsLocating] = useState(false);

  const requestCurrentLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      console.log("Browser ไม่รองรับ Geolocation");
      setLocationResolved(true);
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationResolved(true);
        setIsLocating(false);
      },
      (error) => {
        console.log("ไม่สามารถดึงตำแหน่งปัจจุบันได้:", error);
        setLocationResolved(true);
        setIsLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  useEffect(() => {
    if (location) {
      //console.log("ตำแหน่งที่เลือก:", location);
      localStorage.setItem("lat", location.lat);
      localStorage.setItem("lng", location.lng);
      getAddress();
    }
  }, [location]);

  return (
    <div className="delivery-location-section">
      <Row>
        <Col md={12}>
          <div className="delivery-location-heading">
            <span className="delivery-location-icon">
              <MapPin size={20} aria-hidden="true" />
            </span>
            <div>
              <h6 className="delivery-location-title">ตำแหน่งจัดส่ง</h6>
              <p className="delivery-location-hint">
                {location
                  ? "แตะแผนที่เพื่อเปลี่ยนตำแหน่งจัดส่ง"
                  : "ปักหมุดเพื่อระบุตำแหน่งจัดส่ง"}
              </p>
            </div>
          </div>

          {!locationResolved ? (
            <Button
              className="delivery-location-button mb-3 d-inline-flex align-items-center gap-2"
              onClick={requestCurrentLocation}
              disabled={isLocating}
            >
              <MyLocationIcon fontSize="small" aria-hidden="true" />
              {isLocating ? "กำลังค้นหาตำแหน่ง..." : "ใช้ตำแหน่งปัจจุบัน"}
            </Button>
          ) : (
            <MapContainer
              center={
                location
                  ? [location.lat, location.lng]
                  : DEFAULT_POSITION
              }
              zoom={16}
              className="delivery-location-map"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />

              <LocationPicker location={location} setLocation={setLocation} />

              {location && (
                <RecenterMap position={[location.lat, location.lng]} />
              )}
            </MapContainer>
          )}
        </Col>
      </Row>
    </div>
  );
}
