import { useEffect, useState } from "react";
import { GoogleMap, MarkerF } from "@react-google-maps/api";
import { Row, Col, Button } from "react-bootstrap";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { MapPin } from "lucide-react";
import {
  GoogleMapsStatus,
  useGoogleMapsStatus,
} from "./GoogleMapsProvider";

// 📍 ค่าเริ่มต้นกรณีไม่สามารถหาตำแหน่งปัจจุบันได้
const DEFAULT_POSITION = { lat: 13.7563, lng: 100.5018 };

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

export default function DeliveryLocationMap({ getAddress }) {
  const [location, setLocation] = useState(getStoredLocation);
  const [locationResolved, setLocationResolved] = useState(() =>
    Boolean(getStoredLocation()),
  );
  const [isLocating, setIsLocating] = useState(false);
  const mapsStatus = useGoogleMapsStatus();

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
      localStorage.setItem("lat", location.lat);
      localStorage.setItem("lng", location.lng);
      if (mapsStatus === "ready") {
        getAddress(location);
      }
    }
  }, [location, mapsStatus, getAddress]);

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
          ) : mapsStatus === "ready" ? (
            <GoogleMap
              mapContainerClassName="delivery-location-map"
              center={location || DEFAULT_POSITION}
              zoom={16}
              onClick={(event) => {
                const lat = event.latLng?.lat();
                const lng = event.latLng?.lng();
                if (lat !== undefined && lng !== undefined) {
                  setLocation({ lat, lng });
                }
              }}
              options={{
                fullscreenControl: false,
                mapTypeControl: false,
                streetViewControl: false,
                zoomControl: true,
              }}
            >
              {location && (
                <MarkerF
                  position={location}
                  draggable
                  onDragEnd={(event) => {
                    const lat = event.latLng?.lat();
                    const lng = event.latLng?.lng();
                    if (lat !== undefined && lng !== undefined) {
                      setLocation({ lat, lng });
                    }
                  }}
                />
              )}
            </GoogleMap>
          ) : (
            <GoogleMapsStatus className="delivery-location-map delivery-location-map-message" />
          )}
        </Col>
      </Row>
    </div>
  );
}
