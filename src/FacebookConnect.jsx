
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { AuthData } from "./ContextData";
import "./FacebookConnect.css";

const APP_ID = import.meta.env.VITE_META_APP_ID;

const getFacebookPages = (accessToken) =>
  new Promise((resolve, reject) => {
    window.FB.api(
      "/me/accounts",
      "GET",
      {
        fields: "id,name,access_token",
        access_token: accessToken
      },
      (response) => {
        if (response?.error) {
          reject(new Error(response.error.message || "ไม่สามารถดึงรายชื่อเพจได้"));
          return;
        }

        if (!Array.isArray(response?.data)) {
          reject(new Error("รูปแบบข้อมูลเพจจาก Facebook ไม่ถูกต้อง"));
          return;
        }

        resolve(response.data);
      }
    );
  });

export default function FacebookConnect() {
  const { setShop } = useContext(AuthData);
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (window.location.protocol !== "https:") {
      setError("Facebook Login ต้องเปิดเว็บไซต์ผ่าน HTTPS ก่อนจึงจะเชื่อมต่อได้");
      return;
    }

    if (!APP_ID) {
      setError("กรุณาตั้งค่า VITE_META_APP_ID");
      return;
    }

    window.fbAsyncInit = function () {
      window.FB.init({
        appId: APP_ID,
        cookie: true,
        xfbml: false,
        version: import.meta.env.VITE_META_GRAPH_VERSION
      });

      setReady(true);
    };

    if (!document.getElementById("facebook-jssdk")) {
      const script = document.createElement("script");
      script.id = "facebook-jssdk";
      script.src = "https://connect.facebook.net/th_TH/sdk.js";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    } else if (window.FB) {
      window.FB.init({
        appId: APP_ID,
        cookie: true,
        xfbml: false,
        version: import.meta.env.VITE_META_GRAPH_VERSION
      });
      setReady(true);
    }
  }, []);

  const loginFacebook = () => {
    if (window.location.protocol !== "https:") {
      setError("Facebook Login ต้องเปิดเว็บไซต์ผ่าน HTTPS ก่อนจึงจะเชื่อมต่อได้");
      return;
    }

    if (!ready || !window.FB) return;

    setLoading(true);
    setError("");

    try {
      window.FB.login((response) => {
        if (!response?.authResponse) {
          setError("คุณยกเลิกการเข้าสู่ระบบ Facebook");
          setLoading(false);
          return;
        }

        getFacebookPages(response.authResponse.accessToken)
          .then((data) => {
            setPages(data);
            setConnected(true);

            if (!data.length) {
              setError("ไม่พบเพจที่บัญชีนี้มีสิทธิ์จัดการ");
            }
          })
          .catch((err) => {
            setError(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
          })
          .finally(() => {
            setLoading(false);
          });
      }, {
        scope: "pages_show_list",
        return_scopes: true
      });
    } catch (err) {
      setLoading(false);
      setError(
        err instanceof Error ? err.message : "ไม่สามารถเปิดหน้าต่าง Facebook Login ได้"
      );
    }
  };

  const selectPage = async () => {
    if (!selectedPage) return;
    if (!selectedPage.access_token) {
      setError("Facebook ไม่ได้ส่งรหัสการเข้าถึงของเพจที่เลือกมา");
      return;
    }

    setLoading(true);
    setError("");

    try {
      localStorage.setItem("page_access_token", selectedPage.access_token);
      localStorage.setItem("facebook_page_id", selectedPage.id);
      localStorage.setItem("facebook_page_name", selectedPage.name);
      setShop((currentShop) => ({
        ...currentShop,
        facebook_token: selectedPage.access_token,
        facebook_page_id: selectedPage.id,
        facebook_page_name: selectedPage.name
      }));

      await Swal.fire({
        title: "เชื่อมต่อเพจสำเร็จ",
        text: selectedPage.name,
        icon: "success",
        confirmButtonText: "กลับไปยังโปรไฟล์"
      });
      navigate("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลเพจได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fb-page">
      <div className="fb-card">
        <div className="fb-logo">S</div>

        <h1>SASI POS</h1>
        <p className="subtitle">
          เชื่อมต่อ Facebook Page
        </p>

        {!connected ? (
          <>
            <div className="fb-info">
              <span className="fb-icon">f</span>
              <h2>เชื่อมต่อบัญชี Facebook</h2>
              <p>
                เข้าสู่ระบบด้วย Facebook
                เพื่อเลือกเพจที่คุณมีสิทธิ์จัดการ
              </p>
            </div>

            <button
              className="fb-login"
              onClick={loginFacebook}
              disabled={!ready || loading}
            >
              {loading
                ? "กำลังเข้าสู่ระบบ..."
                : "f  Login with Facebook"}
            </button>
          </>
        ) : (
          <>
            <h2>เลือกเพจที่ต้องการเชื่อมต่อ</h2>
            <p className="subtitle">
              กรุณาเลือกเพจ Facebook ของคุณ
            </p>

            <div className="page-list">
              {pages.map((page) => (
                <button
                  key={page.id}
                  className={`page-item ${
                    selectedPage?.id === page.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => setSelectedPage(page)}
                >
                  <span className="page-avatar">f</span>

                  <span className="page-name">
                    <strong>{page.name}</strong>
                    <small>Page ID: {page.id}</small>
                  </span>

                  <span>
                    {selectedPage?.id === page.id ? "✓" : "○"}
                  </span>
                </button>
              ))}
            </div>

            <button
              className="fb-login"
              disabled={!selectedPage || loading}
              onClick={selectPage}
            >
              {loading ? "กำลังบันทึก..." : "ยืนยันการเลือกเพจ"}
            </button>

            <button
              className="back-button"
              onClick={() => {
                setConnected(false);
                setSelectedPage(null);
                setPages([]);
              }}
            >
              กลับ
            </button>
          </>
        )}

        {error && <div className="fb-error">{error}</div>}

        <div className="fb-footer">
          เชื่อมต่ออย่างปลอดภัยด้วย Meta Platform
          <br />
          SASI POS © 2026
        </div>
      </div>
    </div>
  );
}
