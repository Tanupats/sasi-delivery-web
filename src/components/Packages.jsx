import { useContext, useState } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import Swal from "sweetalert2";
import { http } from "../http";
import { AuthData } from "../ContextData";

const Packages = () => {
  const navigate = useNavigate();
  const { shop, setShop, getUser } = useContext(AuthData);
  const [selectedPackage, setSelectedPackage] = useState(
    shop?.package_name || "trial",
  );
  const [loading, setLoading] = useState(false);

  const packagePlans = [
    {
      value: "trial",
      name: "ทดลองใช้ฟรี",
      duration: "7 วัน",
      price: "ฟรี",
      description: "ทดลองใช้งานฟีเจอร์ครบรูปแบบ",
      className: "package-plan-trial",
    },
    {
      value: "pro",
      name: "แพ็กเกจ Pro",
      duration: "1 เดือน",
      price: "600",
      description: "เหมาะสำหรับร้านที่ใช้งานทุกวัน",
      className: "package-plan-pro",
    },
    {
      value: "premium",
      name: "แพ็กเกจ Premium",
      duration: "1 ปี",
      price: "5900",
      description: "คุ้มค่าที่สุดสำหรับการใช้งานยาวนาน",
      className: "package-plan-premium",
    },
  ];

  const purchasePackage = async () => {
    if (!shop?.id) return;

    const plan = packagePlans.find(
      (item) => item.value === selectedPackage,
    );

    const result = await Swal.fire({
      title: `ยืนยันการเลือก${plan.name}?`,
      text: `ระยะเวลาใช้งาน ${plan.duration}`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#f97316",
    });

    if (!result.isConfirmed) return;

    const dateStart = new Date();
    const dateEnd = new Date(dateStart);

    if (selectedPackage === "trial") {
      dateEnd.setDate(dateEnd.getDate() + 7);
    } else if (selectedPackage === "pro") {
      dateEnd.setMonth(dateEnd.getMonth() + 1);
    } else {
      dateEnd.setFullYear(dateEnd.getFullYear() + 1);
    }

    setLoading(true);
    try {
      await http.put(`/shop/${shop.id}`, {
        package_name: selectedPackage,
        date_start: dateStart.toISOString(),
        end_date: dateEnd.toISOString(),
        payment: selectedPackage === "trial" ? "free" : "unpaid",
      });

      setShop({
        ...shop,
        package_name: selectedPackage,
        date_start: dateStart.toISOString(),
        end_date: dateEnd.toISOString(),
        payment: selectedPackage === "trial" ? "free" : "unpaid",
      });
      getUser?.();

      await Swal.fire({
        title: "อัปเดตแพ็กเกจสำเร็จ",
        text: `ใช้งาน ${plan.name} ได้ทันที`,
        icon: "success",
        confirmButtonText: "ตกลง",
      });
      navigate("/profile");
    } catch (error) {
      console.error(error);
      await Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: "ไม่สามารถอัปเดตแพ็กเกจได้",
        icon: "error",
        confirmButtonText: "ตกลง",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="packages-page">
      <div className="packages-container">
        <div className="packages-header">
          <Button
            type="button"
            variant="outline-secondary"
            className="packages-back-button"
            onClick={() => navigate("/profile")}
          >
            ← กลับไปโปรไฟล์
          </Button>
          <div className="packages-heading">
            <span>แพ็กเกจร้านค้า</span>
            <h1>เลือกแพ็กเกจที่ใช่สำหรับร้านของคุณ</h1>
          </div>
        </div>

        <Card className="packages-current-card">
          <span>แพ็กเกจปัจจุบัน</span>
          <strong>{shop?.package_name || "-"}</strong>
          {shop?.end_date && (
            <small>
              ใช้งานถึง {moment(shop.end_date).format("DD/MM/YYYY")}
            </small>
          )}
        </Card>

        <Row className="g-3 packages-grid">
          {packagePlans.map((plan) => (
            <Col key={plan.value} lg={4} md={6} sm={12}>
              <button
                type="button"
                className={`packages-plan ${plan.className} ${
                  selectedPackage === plan.value ? "selected" : ""
                }`}
                onClick={() => setSelectedPackage(plan.value)}
              >
                <div className="packages-plan-header">
                  <span>{plan.duration}</span>
                  {shop?.package_name === plan.value && (
                    <small className="packages-current-badge">ปัจจุบัน</small>
                  )}
                </div>
                <h2>{plan.name}</h2>
                <p>{plan.description}</p>
                <div className="packages-price">
                  <strong>{plan.price}</strong>
                  {plan.value !== "trial" && <span> บาท</span>}
                </div>
              </button>
            </Col>
          ))}
        </Row>

        <div className="packages-actions">
          <Button
            className="packages-confirm-button"
            disabled={loading}
            onClick={purchasePackage}
          >
            {loading
              ? "กำลังอัปเดต..."
              : `ยืนยันแพ็กเกจ ${
                  packagePlans.find((item) => item.value === selectedPackage)
                    ?.name || ""
                }`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Packages;
