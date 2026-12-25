import { useContext, useState, useEffect, useCallback } from "react";
import { AuthData, DEFAULT_CUTLERY_NOTE } from "../ContextData";
import {
  Row,
  Col,
  Card,
  Image,
  Button,
  Form,
  Alert,
  ButtonGroup,
  Modal,
} from "react-bootstrap";
import Swal from "sweetalert2";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import { useNavigate } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import PaymentsIcon from "@mui/icons-material/Payments";
import DeliveryDiningIcon from "@mui/icons-material/DeliveryDining";
import LocalDiningIcon from "@mui/icons-material/LocalDining";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import axios from "axios";
import { ArrowLeft, MapPin, Pencil, UserRound } from "lucide-react";
import LocationPicker from "./LocationPicker";
import { showNotification } from "../utils/notification";
const Cart = () => {
  const cutleryNote = DEFAULT_CUTLERY_NOTE;
  const router = useNavigate();
  const {
    toTal,
    cart,
    sumPrice,
    removeCart,
    saveOrder,
    updateNote,
    setMenuPichet,
    setMenuNormal,
    updateQuantity,
    resetCart,
    Address,
    setAddress,
    paymentType,
    setPaymentType,
    setOrderType,
    orderType,
    api_url,
    messengerId,
    setName,
    name,
    deliveryFee,
    setDeliveryFee,
    deliveryDate,
    setDeliveryDate,
    deliverySlot,
    setDeliverySlot,
    isPreorder,
  } = useContext(AuthData);

  const [loading, setLoading] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const editingItem = cart.find((item) => item.id === editingItemId);
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const minDate = tomorrowDate.toISOString().slice(0, 10);
  const chargedDeliveryFee =
    orderType === "สั่งกลับบ้าน" ? Number(deliveryFee) || 0 : 0;

  const getProfile = async () => {
    const res = await axios
      .get(`${api_url}/bills/profile/${messengerId}`)
      .then((data) => data);
    if (res.status === 200) {
      const name = res.data?.customerName;
      setName(name);
      localStorage.setItem("name", name);
    } else {
      setName("");
    }
  };

  const getAddress = useCallback(async ({ lat, lng }) => {
    try {
      const geocoder = new window.google.maps.Geocoder();
      const { results } = await geocoder.geocode({
        location: { lat, lng },
        language: "th",
      });
      const addressResult =
        results.find((result) =>
          result.types.some((type) =>
            ["street_address", "premise"].includes(type),
          ),
        ) || results[0];

      if (!addressResult?.formatted_address) {
        showNotification.warning("ไม่พบรายละเอียดที่อยู่ของตำแหน่งนี้");
        return;
      }

      setAddress(addressResult.formatted_address);
    } catch (error) {
      console.error("ไม่สามารถดึงที่อยู่ได้:", error);
      showNotification.error(
        "ดึงที่อยู่จาก Google Maps ไม่สำเร็จ กรุณาตรวจสอบว่าเปิด Geocoding API แล้ว",
      );
    }
  }, [setAddress]);

  const onSave = async (e) => {
    e.preventDefault();

    if (!orderType) {
      await Swal.fire({
        title: "กรุณาเลือกวิธีรับอาหาร",
        text: "เลือกจัดส่ง ทานร้าน หรือรับเองก่อนยืนยันคำสั่งซื้อ",
        icon: "warning",
        confirmButtonText: "ตกลง",
      });
      return;
    }

    const result = await Swal.fire({
      title: "ยืนยันการสั่งซื้อ?",
      text: "เมื่อยืนยันแล้ว ระบบจะบันทึกคำสั่งซื้อ",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      setLoading(true);

      const isSaved = await saveOrder();
      if (!isSaved) return;

      await Swal.fire({
        title: "สำเร็จ!",
        text: "บันทึกคำสั่งซื้อเรียบร้อยแล้ว",
        icon: "success",
        confirmButtonText: "ตกลง",
        timer: 1500,
        showConfirmButton: false,
      });

      router("/Myorder");
    } catch (error) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: "ไม่สามารถบันทึกคำสั่งซื้อได้",
        icon: "error",
        confirmButtonText: "ตกลง",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProfile();
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Card style={{ height: "100%", marginBottom: "32px" }}>
        <Card.Body style={{ height: "100%" }}>
          {" "}
          <Card.Title as={"h6"} className="mb-2  mt-2 text-left">
          รายการสินค้าในตะกร้า <span className="cart-count">({toTal} รายการ)</span>
          </Card.Title>
          <Row>
            {cart.length !== 0 &&
              cart?.map((item) => {
                return (
                  <Col md={4} xs={12} key={item.id} className="cart-item-col">
                    <Card className="cart-item-card">
                      <Card.Body className="p-0">
                        <Row className="cart-item-main align-items-center">
                          {/* รูป */}
                          <Col xs={4} md={4} className="cart-item-image-col">
                            <Image
                              title={item.name}
                              className="cart-item-image"
                              src={`${api_url}/images/${item.photo}`}
                            />
                          </Col>

                          {/* รายการ */}
                          <Col xs={8} md={8} className="cart-item-details">
                            <h6 className="cart-item-name">{item.name}</h6>
                            {item.note && (
                              <small className="cart-item-note">
                                {item.note}
                              </small>
                            )}
                            <b className="cart-item-price">
                              {item.price} ฿
                            </b>{" "}
                            <br />
                            {/* จำนวน */}
                            <div className="cart-quantity-control">
                              <Button
                                size="sm"
                                className="cart-quantity-button"
                                style={{
                                  background: "#FD720D",
                                  border: "none",
                                }}
                                onClick={() => {
                                  if (item.quantity > 1) {
                                    updateQuantity(item.id, item.quantity - 1);
                                  }
                                }}
                              >
                                -
                              </Button>

                              <b className="cart-quantity-value">
                                {item.quantity}
                              </b>

                              <Button
                                size="sm"
                                className="cart-quantity-button"
                                style={{
                                  background: "#FD720D",
                                  border: "none",
                                }}
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                              >
                                +
                              </Button>
                            </div>
                          </Col>

                          {/* ลบ */}
                          <Col xs={2} className="cart-remove-col text-end">
                            <Button
                              className="cart-remove-button"
                              onClick={() => removeCart(item.id)}
                              variant="gray"
                            >
                              <RemoveCircleOutlineIcon />
                            </Button>
                          </Col>

                          <Col xs={12} className="cart-item-options">
                            <Button
                              type="button"
                              variant="link"
                              className="cart-edit-details-button"
                              aria-haspopup="dialog"
                              onClick={() => setEditingItemId(item.id)}
                            >
                              <Pencil size={14} /> แก้ไขรายละเอียด
                            </Button>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}

            {cart.length > 0 ? (
              <>
                <Col md={12} xs={12}>
                  <Button
                    className="d-inline-flex align-items-center gap-1"
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => router(-1)}
                  >
                    <ArrowLeft size={16} /> เลือกรายการเพิ่มเติม
                  </Button>
                  <Form
                    id="save"
                    onSubmit={(e) => {
                      onSave(e);
                    }}
                  >
                    <div className="order-type when-print p-3">
                      <Form.Label style={{ fontWeight: 500 }}>
                        {" "}
                        เลือกวิธีรับอาหาร
                      </Form.Label>
                      <Row>
                        {/* <Col md={4} xs={4} className="mb-2">
                          <Button
                            className="w-100"
                            variant={
                              isPreorder ? "outline-secondary" : "secondary"
                            }
                            onClick={() => {
                              setIsPreorder(false);
                              setDeliveryDate(minDate);
                            }}
                          >
                            จัดส่งวันนี้
                          </Button>
                        </Col> */}
                        {/* <Col md={4} xs={4} className="mb-2">
                          <Button
                            className="w-100"
                            variant={
                              isPreorder ? "secondary" : "outline-secondary"
                            }
                            onClick={() => {
                              setIsPreorder(true);
                              setOrderType("สั่งกลับบ้าน");
                              setDeliveryFee(5);
                              setDeliveryDate(minDate);
                            }}
                          >
                            เลือกวันที่จัดส่ง
                          </Button>
                        </Col> */}
                      </Row>
                      {isPreorder && (
                        <>
                          <Row className="mb-3">
                            <Col xs={12}>
                              <Form.Group>
                                <Form.Label style={{ fontWeight: 500 }}>
                                  วันที่จัดส่ง
                                </Form.Label>

                                <Form.Control
                                  type="date"
                                  min={minDate}
                                  value={deliveryDate}
                                  onChange={(e) =>
                                    setDeliveryDate(e.target.value)
                                  }
                                  required
                                />
                              </Form.Group>
                            </Col>
                          </Row>
                          <Row className="mb-3">
                            <Col xs={12}>
                              <Form.Group>
                                <Form.Label style={{ fontWeight: 500 }}>
                                  เลือกรอบจัดส่ง
                                </Form.Label>
                                <ButtonGroup className="d-flex">
                                  <Button
                                    variant={
                                      deliverySlot === "รอบเช้า"
                                        ? "success"
                                        : "outline-success"
                                    }
                                    onClick={() => setDeliverySlot("รอบเช้า")}
                                  >
                                    รอบเช้า 10.00 - 12.00
                                  </Button>
                                  <Button
                                    variant={
                                      deliverySlot === "รอบบ่าย"
                                        ? "primary"
                                        : "outline-primary"
                                    }
                                    onClick={() => setDeliverySlot("รอบบ่าย")}
                                  >
                                    รอบบ่าย 13.00 - 15.00
                                  </Button>
                                </ButtonGroup>
                              </Form.Group>
                            </Col>
                          </Row>
                        </>
                      )}
                      {!isPreorder && (
                        <Row className="mb-2">
                          <Col md={4} xs={4} className="mb-2">
                            <Button
                              type="button"
                              className={`order-type-button order-type-delivery ${orderType === "สั่งกลับบ้าน" ? "active" : ""}`}
                              onClick={() => {
                                setOrderType("สั่งกลับบ้าน");
                                getProfile();
                                setDeliveryFee(5);
                              }}
                            >
                              {" "}
                              <DeliveryDiningIcon /> <br /> จัดส่ง
                            </Button>
                          </Col>
                          <Col md={4} xs={4} className="mb-2">
                            <Button
                              type="button"
                              className={`order-type-button order-type-dine-in ${orderType === "เสิร์ฟในร้าน" ? "active" : ""}`}
                              onClick={() => {
                                setOrderType("เสิร์ฟในร้าน");
                                setAddress("");
                                setDeliveryFee(0);
                                localStorage.removeItem("lat");
                                localStorage.removeItem("lng");
                              }}
                            >
                              {" "}
                              <LocalDiningIcon /> <br /> ทานร้าน
                            </Button>
                          </Col>
                          <Col md={4} xs={4} className="mb-2 d-flex">
                            <Button
                              type="button"
                              className={`order-type-button order-type-pickup ${orderType === "รับเอง" ? "active" : ""}`}
                              onClick={() => {
                                setOrderType("รับเอง");
                                setAddress("");
                                setDeliveryFee(0);
                                localStorage.removeItem("lat");
                                localStorage.removeItem("lng");
                              }}
                            >
                              {" "}
                              <ShoppingBagIcon /> <br /> รับเอง
                            </Button>
                          </Col>
                        </Row>
                      )}
                      {orderType === "สั่งกลับบ้าน" && (
                        <Form.Group className="mt-2">
                          <Form.Label style={{ fontWeight: 500 }}>
                            <UserRound size={16} aria-hidden="true" /> ลูกค้า
                          </Form.Label>
                          <Form.Control
                            title="กรอกชื่อ facebook"
                            type="text"
                            value={name}
                            className="mb-2 mt-1"
                            onChange={(e) => {
                              localStorage.setItem("name", e.target.value);
                              setName(e.target.value);
                            }}
                            placeholder="กรอกชื่อ facebook ร้านจะติดต่อกลับทาง messenger"
                            required
                          />
                          <Form.Label style={{ fontWeight: 500 }}>
                            <MapPin size={16} aria-hidden="true" /> ที่อยู่จัดส่ง
                            และรายละเอียด
                          </Form.Label>{" "}
                          <Form.Control
                            as="textarea"
                            rows={3}
                            value={Address}
                            required
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="ที่อยู่จากแผนที่ เพิ่มบ้านเลขที่ อาคาร ชั้น จุดสังเกต และเบอร์โทรติดต่อ"
                            className="mt-1"
                          />
                        </Form.Group>
                      )}
                    </div>

                    {orderType === "สั่งกลับบ้าน" && (
                      <LocationPicker getAddress={getAddress} />
                    )}

                    <div className="summary-section">
                      <div className="summary-card">
                        <div className="summary-row">
                          <span className="summary-label">ยอดรวมสินค้า</span>
                          <span className="summary-value">{sumPrice} ฿</span>
                        </div>
                        {orderType === "สั่งกลับบ้าน" && (
                          <>
                            <div className="summary-row delivery-fee-row">
                              <span className="summary-label">ค่าบริการจัดส่ง</span>
                              <span className="summary-value">
                                {chargedDeliveryFee} ฿
                              </span>
                            </div>
                          </>
                        )}
                        <div className="summary-row">
                          <span className="summary-label">จำนวน</span>
                          <span className="summary-value">{toTal} รายการ</span>
                        </div>
                        <div className="summary-divider"></div>
                        <div className="summary-row total">
                          <span className="summary-label">รวมทั้งหมด</span>
                          <span className="summary-value">
                            {sumPrice + chargedDeliveryFee} ฿
                          </span>
                        </div>
                      </div>

                      <Form.Group className="mt-3">
                        <Form.Label className="payment-title">
                          วิธีการชำระเงิน
                        </Form.Label>
                        <div className="payment-buttons">
                          <Button
                            type="button"
                            className={`payment-btn payment-btn-transfer ${paymentType === "bank_transfer" ? "active" : ""}`}
                            onClick={() => setPaymentType("bank_transfer")}
                          >
                            <AccountBalanceIcon className="payment-icon" />
                            <span>เงินโอน</span>
                          </Button>
                          <Button
                            type="button"
                            className={`payment-btn payment-btn-cash ${paymentType === "cash" ? "active" : ""}`}
                            onClick={() => setPaymentType("cash")}
                          >
                            <PaymentsIcon className="payment-icon" />
                            <span>ชำระเงินสด</span>
                          </Button>
                        </div>
                      </Form.Group>
                    </div>
                  </Form>

                  <Row>
                    <Col md={6} xs={6} className="mt-2">
                      <Button
                        className="cart-action-button cart-confirm-button"
                        form="save"
                        type="submit"
                        variant="success"
                        disabled={loading}
                      >
                        {loading ? (
                          "กำลังบันทึก..."
                        ) : (
                          <>
                            {" "}
                            <CheckCircleIcon /> ยืนยัน
                          </>
                        )}
                      </Button>
                    </Col>
                    <Col md={6} xs={6} className="mt-2">
                      <Button
                        className="cart-action-button cart-cancel-button"
                        onClick={() => resetCart()}
                        variant="danger"
                      >
                        <CancelIcon /> ยกเลิก
                      </Button>
                    </Col>
                  </Row>
                </Col>
              </>
            ) : (
              <Col>
                <Alert
                  variant="danger"
                  className="pd-3 text-center text-bold mt-3"
                >
                  <b>ยังไม่มีรายการอาหารในตะกร้า </b>
                </Alert>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>
      <Modal
        show={Boolean(editingItem)}
        onHide={() => setEditingItemId(null)}
        centered
        dialogClassName="cart-edit-modal"
      >
        {editingItem && (
          <>
            <Modal.Header closeButton>
              <Modal.Title>แก้ไขรายละเอียด</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="cart-edit-modal__item">{editingItem.name}</p>
              {editingItem.option_menu === "Y" && (
                <div className="cart-option-buttons">
                  <Button
                    type="button"
                    className="cart-option-button"
                    variant={
                      editingItem.name.includes("พิเศษ")
                        ? "outline-primary"
                        : "primary"
                    }
                    aria-pressed={!editingItem.name.includes("พิเศษ")}
                    onClick={() => setMenuNormal(editingItem.id)}
                  >
                    ธรรมดา
                  </Button>
                  <Button
                    type="button"
                    className="cart-option-button"
                    variant={
                      editingItem.name.includes("พิเศษ")
                        ? "success"
                        : "outline-success"
                    }
                    aria-pressed={editingItem.name.includes("พิเศษ")}
                    onClick={() =>
                      setMenuPichet(editingItem.id, editingItem)
                    }
                  >
                    พิเศษ
                  </Button>
                </div>
              )}
              <Form.Group>
                <Form.Check
                  type="checkbox"
                  id={`cart-cutlery-${editingItem.id}`}
                  label="รับช้อน"
                  checked={(editingItem.note ?? "")
                    .split(" / ")
                    .includes(cutleryNote)}
                  onChange={(e) => {
                    const noteParts = (editingItem.note ?? "")
                      .split(" / ")
                      .filter((part) => part && part !== cutleryNote);
                    if (e.target.checked) noteParts.push(cutleryNote);
                    updateNote(editingItem.id, noteParts.join(" / "));
                  }}
                  className="mb-2"
                />
                <Form.Label htmlFor={`cart-note-${editingItem.id}`}>
                  หมายเหตุเพิ่มเติม
                </Form.Label>
                <Form.Control
                  id={`cart-note-${editingItem.id}`}
                  className="cart-note-input"
                  type="text"
                  placeholder="เพิ่มรายละเอียดที่ต้องการ"
                  value={editingItem.note ?? ""}
                  onChange={(e) =>
                    updateNote(editingItem.id, e.target.value)
                  }
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button
                type="button"
                className="cart-edit-modal__done"
                onClick={() => setEditingItemId(null)}
              >
                เสร็จสิ้น
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  );
};

export default Cart;
