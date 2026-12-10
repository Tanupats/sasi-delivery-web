import { useContext, useEffect, useState } from "react";
import { Card, Row, Col, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { http } from "../http";
import { AuthData } from "../ContextData";
import Swal from "sweetalert2";
import moment from "moment";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

const isShopOpenValue = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true", "open", "เปิด"].includes(
    String(value).trim().toLowerCase(),
  );

const Profile = () => {
  const { user, setUser, shop, getUser, setShop } = useContext(AuthData);
  const [status, setStatus] = useState(() => isShopOpenValue(shop?.is_open));
  const navigate = useNavigate();
  const hasShopStatus = shop?.is_open !== undefined && shop?.is_open !== null;

  useEffect(() => {
    if (!hasShopStatus) return;
    setStatus(isShopOpenValue(shop.is_open));
  }, [shop?.is_open, hasShopStatus]);

  const getRemainingDays = () => {
    if (!shop?.end_date) return "N/A";
    const today = moment();
    const endDate = moment(shop.end_date);
    const days = endDate.diff(today, "days");
    if (days < 0) return "หมดอายุแล้ว";
    return days;
  };


  
  const updateData = async () => {
    await http.put("/user/" + user?.id, { phone: user?.phone });
    await http.put("/shop/" + shop?.id, { 
       is_open: status,
       open_time:shop.open_time,
       delivery_fee:Number(shop.delivery_fee),
       promtpay:shop.promtpay,
       account_payment:shop.account_payment
      }).then(
      (res) => {
        if (res) {
          getUser(); 
          Swal.fire({
            title: "แก้ไขข้อมูลสำเร็จ",
            icon: "success",
            confirmButtonText: "ยืนยัน",
          });
        }
      },
    );
  };

  return (
    <div className="profile-page">
      <Row className="justify-content-center">
        <Col xl={8} lg={9} md={11}>
          <Card className="profile-card">
            <div className="profile-header">
              {shop?.photo ? (
                <img
                  className="profile-avatar"
                  src={`${import.meta.env.VITE_API_URL}/images/${shop.photo}`}
                  alt={shop?.name || "รูปร้านค้า"}
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div className="profile-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || "S"}
                </div>
              )}
              <div>
                <Card.Title className="profile-title">โปรไฟล์ร้านค้า</Card.Title>
                <p className="profile-subtitle">
                  จัดการข้อมูลบัญชีผู้ใช้และรายละเอียดร้านค้า
                </p>
              </div>
            </div>

            <div className="profile-section">
              <h6 className="profile-section-title">บัญชีผู้ใช้งาน</h6>
              <Row className="g-3">
                <Col md={6}>
                  <label className="profile-label">ชื่อ-นามสกุล</label>
                  <input
                    className="form-control profile-input"
                    value={user?.name || ""}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">เบอร์โทร</label>
                  <input
                    type="tel"
                    className="form-control profile-input"
                    value={user?.phone || ""}
                    onChange={(e) => setUser({ ...user, phone: e.target.value })}
                  />
                </Col>
                <Col md={12}>
                  <label className="profile-label">อีเมล</label>
                  <input
                    disabled
                    readOnly
                    type="email"
                    className="form-control profile-input"
                    value={user?.email || ""}
                  />
                </Col>
              </Row>
            </div>

            <div className="profile-section">
              <h6 className="profile-section-title">ข้อมูลร้านค้า</h6>
              <Row className="g-3">
                <Col md={6}>
                  <label className="profile-label">ชื่อร้านค้า</label>
                  <input
                    className="form-control profile-input"
                    value={shop?.name || ""}
                    onChange={(e) => setShop({ ...shop, name: e.target.value })}
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">บัญชีธนาคาร</label>
                  <input
                    placeholder="ชื่อบัญชีธนาคาร"
                    className="form-control profile-input"
                    value={shop?.account_payment || ""}
                    onChange={(e) => setShop({ ...shop, account_payment: e.target.value })}
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">หมายเลขพร้อมเพย์</label>
                  <input
                    placeholder="หมายเลขพร้อมเพย์"
                    className="form-control profile-input"
                    value={shop?.promtpay || ""}
                    onChange={(e) => setShop({ ...shop, promtpay: e.target.value })}
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">ค่าบริการจัดส่ง (บาท)</label>
                  <input
                    type="number"
                    className="form-control profile-input"
                    value={shop?.delivery_fee || ""}
                    onChange={(e) =>
                      setShop({ ...shop, delivery_fee: e.target.value })
                    }
                  />
                </Col>
              </Row>

              <Alert
                className="profile-package-alert profile-package-link"
                role="button"
                tabIndex={0}
                onClick={() => navigate("/packages")}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    navigate("/packages");
                  }
                }}
              >
                <div className="profile-package-heading">
                  <span>แพ็คเกจ</span>
                  <strong>{shop?.package_name || "-"}</strong>
                </div>
                <div className="profile-package-details">
                  <span>
                    วันที่ใช้งาน {moment(shop?.date_start).format("DD/MM/YYYY")} -{" "}
                    {moment(shop?.end_date).format("DD/MM/YYYY")}
                  </span>
                  <strong>เหลือ {getRemainingDays()} วัน · ดู/ซื้อแพ็คเกจ</strong>
                </div>
              </Alert>
            </div>

            <div className="profile-section">
              <h6 className="profile-section-title">การใช้งานร้าน</h6>
              <Row className="g-3">
                <Col md={6}>
                  <label className="profile-label">วันที่ลงทะเบียน</label>
                  <input
                    className="form-control profile-input"
                    value={moment(shop?.creted).format("DD/MM/YYYY")}
                    disabled
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">รหัสการเข้าถึงเพจ</label>
                  <input
                    type="password"
                    className="form-control profile-input"
                    value={shop?.facebook_token || ""}
                    onChange={(e) =>
                      setShop({
                        ...shop,
                        facebook_token: e.target.value,
                      })
                    }
                  />
                  <Button
                    className="w-100 profile-facebook-button mt-2"
                    onClick={() => navigate("/facebook")}
                  >
                    เชื่อมต่อเพจ Facebook
                  </Button>
                  <small className="d-block mt-2 text-muted">
                    เพจที่เชื่อมต่อ: {shop?.facebook_page_name || "ยังไม่ได้เชื่อมต่อ"}
                  </small>
                </Col>
                <Col md={6}>
                  <label className="profile-label d-flex align-items-center gap-2">
                    <AccessTimeRoundedIcon
                      fontSize="small"
                      sx={{ color: "#f97316" }}
                    />
                    เวลาเปิด - ปิดร้าน
                  </label>
                  <input
                    type="text"
                    className="form-control profile-input"
                    value={shop?.open_time || ""}
                    onChange={(e) =>
                      setShop({
                        ...shop,
                        open_time: e.target.value,
                      })
                    }
                  />
                </Col>
                <Col md={6}>
                  <label className="profile-label">สถานะร้าน</label>
                  <Button
                    className="w-100 profile-status-button"
                    variant={status ? "success" : "danger"}
                    onClick={() => setStatus(!status)}
                    disabled={!hasShopStatus}
                  >
                    <span className="profile-status-dot" />
                    {!hasShopStatus
                      ? "กำลังโหลดสถานะ..."
                      : status
                        ? "ร้านเปิด"
                        : "ร้านปิด"}
                  </Button>
                </Col>
              </Row>
            </div>

            <div className="profile-actions">
              <Button
                className="profile-save-button"
                onClick={updateData}
              >
                บันทึกการแก้ไข
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;
