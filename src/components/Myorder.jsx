import React, { useState, useEffect, useContext } from "react";
import { Row, Card, Alert } from "react-bootstrap";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import axios from "axios";
import Details from "./Details";
import moment from "moment";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import L from "leaflet";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";
import "leaflet/dist/leaflet.css";
import { MapPin } from "lucide-react";
import { AuthData } from "../ContextData";
//import QRCode from "qrcode.react";
//import generatePayload from "promptpay-qr";

const orderLocationIcon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const orderStatusIcons = [
  ReceiptLongIcon,
  RestaurantIcon,
  LocalShippingIcon,
  TaskAltIcon,
];

const OrderStatusStepIcon = ({ icon, active, completed }) => {
  const Icon = orderStatusIcons[Number(icon) - 1];

  if (!Icon) {
    return null;
  }

  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 24,
        height: 24,
        borderRadius: "50%",
        color: active || completed ? "#fff" : "#757575",
        backgroundColor: active || completed ? "#0288d1" : "#e0e0e0",
      }}
    >
      <Icon sx={{ fontSize: 16 }} />
    </span>
  );
};

const getPaymentBadge = (paymentType) => {
  if (paymentType === "bank_transfer") {
    return (
      <span className="order-payment-badge order-payment-badge--transfer">
        เงินโอน
      </span>
    );
  }

  if (paymentType === "cash") {
    return (
      <span className="order-payment-badge order-payment-badge--cash">
        ชำระเงินสด
      </span>
    );
  }

  return null;
};

const getQueueNumber = (item) =>
  item.queue_number ?? item.queue_no ?? item.queueNumber ?? item.queue;

const DeliveryMapPreview = ({ item }) => {
  if (
    item.lat == null ||
    item.lng == null ||
    String(item.lat).trim() === "" ||
    String(item.lng).trim() === ""
  ) {
    return null;
  }

  const coordinates = [Number(item.lat), Number(item.lng)];
  if (
    !coordinates.every(Number.isFinite) ||
    Math.abs(coordinates[0]) > 90 ||
    Math.abs(coordinates[1]) > 180
  ) {
    return null;
  }

  return (
    <div
      className="order-delivery-location"
      role="region"
      aria-label={`แผนที่ตำแหน่งจัดส่ง ${item.address || ""}`}
    >
      <div className="order-delivery-location__label">
        <MapPin size={16} aria-hidden="true" />
        ตำแหน่งจัดส่ง
      </div>
      <MapContainer
        center={coordinates}
        zoom={15}
        className="order-delivery-location__map"
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        zoomControl={false}
        keyboard={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />
        <Marker position={coordinates} icon={orderLocationIcon} />
      </MapContainer>
    </div>
  );
};

const Myorder = () => {
  const steps = [
    "สั่งซื้อสำเร็จ",
    "กำลังเตรียมคำสั่งซื้อ",
    "กำลังจัดส่ง",
    "จัดส่งสำเร็จ",
  ];
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { api_url } =
    useContext(AuthData);
  let messengerId = localStorage.getItem("messangerId");
  const [myOrder, setMyOrder] = useState([]);
  //const [orderHistory, setOrderHistory] = useState([]);
  //const [showQr, setShowQr] = useState(false);
  //const [qrCode, setQrCode] = useState("sample");

  const getMyOrder = async () => {
    await axios
      .get(`${api_url}/bills/myorder?messengerId=${messengerId}`)
      .then((res) => {
        if (res) {
          setMyOrder(res.data);
        }
      });
  };

  // function handleQR(amount) {
  //   setQrCode(generatePayload(promptPay, { amount: Number(amount) }));
  // }

  // const getBillDetails = async (bill_ID) => {
  //   const res = await axios.get(`${api_url}/billsdetails/${bill_ID}`);
  // };

  // const getOrderHistoryByDate = async (date) => {
  //   await axios
  //     .get(
  //       `${api_url}/bills/order-history?messengerId=${messengerId}&date_input=${date}`,
  //     )
  //     .then((res) => {
  //       if (res.status === 200) {
  //         setOrderHistory(res.data);
  //       }
  //     });
  // };

  useEffect(() => {
    getMyOrder();
  }, []);

  return (
    <>
      <Card className="order-list-panel">
        <Card.Body>
          <Card.Title as={"h6"} className="text-center mb-3">
            คำสั่งซื้อ
          </Card.Title>
          <Tabs
            defaultActiveKey="home"
            id="uncontrolled-tab-example"
            className="mb-3"
          >
            <Tab
              onClick={() => getMyOrder()}
              eventKey="home"
              title={<b className="custom-tab-title">ออเดอร์</b>}
            >
              {Array.isArray(myOrder) &&
                myOrder?.map((item, index) => {
                  if (item.statusOrder === "รับออเดอร์แล้ว") {
                    return (
                      <React.Fragment key={index}>
                        <Card className="order-card mb-4">
                          <Card.Body>
                            <div className="order-card__header d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-2">
                              <h6 className="order-card__heading mb-2 mb-md-0">
                                NO-
                               
                                {getQueueNumber(item) != null && (
                                  <>
                                   {getQueueNumber(item)} <br />
                                  </>
                                )}
                                วันที่สั่งออเดอร์ { }
                                {moment(item.Date_times).format("DD-MM-YYYY")}
                                &nbsp; เวลา{" "}
                                {moment(item.Date_times).format("HH:mm")} น.
                              </h6>
                              <div className="order-card__badges">
                                {getPaymentBadge(item.payment_type)}
                                {item.delivery_date && (
                                  <Alert
                                    variant="warning"
                                    className="py-1 px-2 mb-0"
                                  >
                                    พรีออเดอร์
                                  </Alert>
                                )}
                              </div>
                            </div>

                            <Details
                              bill_ID={item.bill_ID}
                              status={item.statusOrder}
                            />

                            {item.ordertype === "สั่งกลับบ้าน" && (
                              <h6>ค่าส่ง {item.delivery_fee} บาท</h6>
                            )}
                            <h6>รวมทั้งหมด {item.amount} บาท</h6>
                            <h6>
                              การรับอาหาร -{" "}
                              {item.ordertype === "สั่งกลับบ้าน"
                                ? "จัดส่งที่ " + item.address
                                : item.ordertype}
                              <br />
                            </h6>
                            {item.ordertype === "สั่งกลับบ้าน" && (
                              <DeliveryMapPreview item={item} />
                            )}

                            <Row className="order-card__stepper">
                              <Stepper
                                activeStep={item.step}
                                orientation={
                                  isMobile ? "vertical" : "horizontal"
                                }
                              >
                                {steps.map((label) => {
                                  return (
                                    <Step key={label}>
                                      <StepLabel StepIconComponent={OrderStatusStepIcon}>
                                        {label}
                                      </StepLabel>
                                    </Step>
                                  );
                                })}
                              </Stepper>
                              {/* {item.payment_status === "ยังไม่ชำระ" ? (
                                <Col md={12} className="mt-3 mb-3">
                                  <Button
                                    variant="outline-primary"
                                    onClick={() => {
                                      (handleQR(Number(item.amount)),
                                        setShowQr(!showQr));
                                    }}
                                  >
                                    จ่ายด้วย qrcode พร้อมเพย์{" "}
                                  </Button>
                                  {showQr ? (
                                    <center>
                                      <QRCode value={qrCode} className="mt-3" />
                                      <h6>
                                        {account_payment} <br /> ยอดรวมทั้งหมด{" "}
                                        {item.amount} บาท
                                      </h6>
                                    </center>
                                  ) : (
                                    <></>
                                  )}
                                </Col>
                              ) : (
                                <Col md={2}>
                                  <Alert
                                    className="mt-4 text-center fw-bold"
                                    variant="success"
                                  >
                                    {" "}
                                    ชำระเงินแล้ว{" "}
                                  </Alert>
                                </Col>
                              )} */}
                            </Row>
                            <></>
                          </Card.Body>
                        </Card>
                      </React.Fragment>
                    );
                  }
                })}

              {myOrder.length === 0 && (
                <Alert variant="danger text-center">ยังไม่มีคำสั่งซื้อ</Alert>
              )}
            </Tab>
            <Tab
              eventKey="profile"
              title={<b className="custom-tab-title">สำเร็จ</b>}
            >
              {myOrder.map((item, index) => {
                if (item.statusOrder !== "รับออเดอร์แล้ว") {
                  return (
                    <React.Fragment key={index}>
                      <Card className="order-card mb-4">
                        <Card.Body>
                          <div className="order-card__header d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-2">
                            <h6 className="order-card__heading mb-2 mb-md-0">
                              NO-{item.bill_ID.slice(-5).toUpperCase()} <br />
                              {getQueueNumber(item) != null && (
                                <>
                                  เลขคิว {getQueueNumber(item)} <br />
                                </>
                              )}
                              วันที่สั่งออเดอร์ { }
                              {moment(item.Date_times).format("YYYY-MM-DD")}
                              &nbsp; เวลา{" "}
                              {moment(item.Date_times).format("HH:mm")} น.
                            </h6>
                            <div className="order-card__badges">
                              {getPaymentBadge(item.payment_type)}
                              {item.delivery_date && (
                                <Alert
                                  variant="warning"
                                  className="py-1 px-2 mb-0"
                                >
                                  พรีออเดอร์{item.delivery_slot ? ` ${item.delivery_slot}` : ""}
                                </Alert>
                              )}
                            </div>
                          </div>
                      
                          <Details
                            bill_ID={item.bill_ID}
                            status={item.statusOrder}
                          />
                          <h6 >
                            รวมค่าอาหารทั้งหมด {item.amount} บาท
                          </h6>
                          {item.ordertype === "สั่งกลับบ้าน" && (
                            <h6 >
                              ค่าส่ง {item.delivery_fee} บาท
                            </h6>
                          )}
                          <h6 >
                            รวมทั้งหมด{" "}
                            {Number(item.amount) + Number(item.delivery_fee)}{" "}
                            บาท
                          </h6>
                          <h6 >
                            วิธีรับสินค้า - {" "}
                            {item.ordertype === "สั่งกลับบ้าน"
                              ? "จัดส่งที่ " + item.address
                              : item.ordertype}
                          </h6>
                          {item.ordertype === "สั่งกลับบ้าน" && (
                            <DeliveryMapPreview item={item} />
                          )}
                          {/* <GetQueueComponent rider_id={item.rider_id} /> */}
                          <Row className="order-card__stepper">
                            <Stepper
                              activeStep={item.step}
                              orientation={isMobile ? "vertical" : "horizontal"}
                            >
                              {steps.map((label) => {
                                return (
                                  <Step key={label}>
                                    <StepLabel StepIconComponent={OrderStatusStepIcon}>
                                      {label}
                                    </StepLabel>
                                  </Step>
                                );
                              })}
                            </Stepper>
                          </Row>
                        </Card.Body>
                      </Card>
                    </React.Fragment>
                  );
                }
              })}

              {myOrder.length === 0 && (
                <Alert variant="danger text-center">ยังไม่มีคำสั่งซื้อ</Alert>
              )}
            </Tab>
            {/* <Tab
              eventKey="order-history"
              title={<b className="custom-tab-title">ประวัติคำสั่งซื้อ</b>}
            >
              <Form className="mb-2">
                <Form.Label> ระบุวันที่สั่งซื้อ</Form.Label>
                <Form.Control
                  type="date"
                  onChange={(e) => getOrderHistoryByDate(e.target.value)}
                />
              </Form>

              {orderHistory.map((item, index) => {
                return (
                  <React.Fragment key={index}>
                    <Card className="mb-4">
                      <Card.Body>
                        <h6>
                          {" "}
                          หมายเลขออเดอร์ {item.bill_ID
                            .slice(-5)
                            .toUpperCase()}{" "}
                          <br /> วันที่สั่งออเดอร์ {}
                          {moment(item.Date_times).format("YYYY-MM-DD")}
                          &nbsp; เวลา {moment(item.Date_times).format(
                            "HH:mm",
                          )}{" "}
                          น.
                        </h6>
                        <hr />
                        <b>รายการสั่งซื้อ</b>
                        <Details
                          bill_ID={item.bill_ID}
                          status={item.statusOrder}
                        />
                        <h6 style={{ fontSize: "18px" }}>
                          รวมค่าอาหารทั้งหมด {item.amount} บาท
                        </h6>
                        {item.ordertype === "สั่งกลับบ้าน" && (
                          <h6 style={{ fontSize: "18px" }}>
                            ค่าส่ง {item.delivery_fee} บาท
                          </h6>
                        )}
                        <h6 style={{ fontSize: "18px" }}>
                          รวมทั้งหมด{" "}
                          {Number(item.amount) + Number(item.delivery_fee)} บาท
                        </h6>
                        <h6 style={{ fontSize: "18px" }}>
                          การรับอาหาร -{" "}
                          {item.ordertype === "สั่งกลับบ้าน"
                            ? "จัดส่งที่ " + item.address
                            : item.ordertype}
                        </h6>
                        <Button
                          variant="light"
                          onClick={() => {
                            getBillDetails(item.bill_ID);
                          }}
                        >
                          {" "}
                          สั่งซื้ออีกครั้ง
                        </Button>
                      </Card.Body>
                    </Card>
                  </React.Fragment>
                );
              })}
              {orderHistory.length === 0 && (
                <Alert variant="danger text-center">
                  ไม่พบคำสั่งซื้อที่ค้นหา
                </Alert>
              )}
            </Tab> */}
          </Tabs>
        </Card.Body>
      </Card>
    </>
  );
};

export default Myorder;
