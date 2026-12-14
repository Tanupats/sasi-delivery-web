import { useState, useEffect, useContext } from "react";
import Button from "react-bootstrap/Button";
import ButtonGroup from "react-bootstrap/ButtonGroup";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import {
  Row,
  Col,
  Table,
  Card,
  Form,
  Container,
  Modal,
  Alert,
} from "react-bootstrap";
import FoodComponent from "./foodComponent";
import CancelIcon from "@mui/icons-material/Cancel";
import { AuthData } from "../ContextData";
import { nanoid } from "nanoid";
import SaveIcon from "@mui/icons-material/Save";
import { http } from "../http";
import generatePayload from "promptpay-qr";
import { useNavigate } from "react-router-dom";
import CircularProgress from "@mui/material/CircularProgress";
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
const Pos = () => {
  const router = useNavigate();
  const {
    addToCart,
    cart,
    sumPrice,
    removeCart,
    saveOrder,
    orderType,
    setOrderType,
    setName,
    name,
    updateQuantity,
    queueNumber,
    shop,
    toTal,
    staffName,
    user,
    printSlip,
    resetCart,
    Id,
  } = useContext(AuthData);

  const [menu, setMenu] = useState();
  const [menuType, setMenuType] = useState();
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const [date, setDate] = useState();
  const [time, setTime] = useState();
  const [defaultMenu, setDefaultMenu] = useState({});
  const [newId, setNewId] = useState("");

  const token = localStorage.getItem("token");
  const phone = user?.phone;
  const [phoneNumber, setPhoneNumber] = useState(String(phone));
  const [showQr, setShowQr] = useState(false);
  const [qrCode, setQrCode] = useState("sample");
  const [newPrice, setNewPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [shopId, setShopId] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [loadingByeType, setLoadingByType] = useState(false);

  const [activeTypeRecipe, setActiveTypeRecipe] = useState("เสิร์ฟในร้าน");
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMenu = (menu || []).filter((item) =>
    item.foodname?.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );

  const formatMoney = (val) => {
    return new Intl.NumberFormat().format(val);
  };

  function handleQR() {
    setQrCode(generatePayload(phoneNumber, { amount: sumPrice }));
  }

  const confirmMenu = async () => {
    let ID = nanoid(10);
    setNewId(ID);
    addToCart({ ...defaultMenu, id: ID, quantity: quantity });
    handleClose();
    setQuantity(1);
  };

  const onSelectMenu = (obj) => {
    setDefaultMenu(obj);
    setNewPrice(obj.Price);
    handleShow();
  };

  const getMenu = () => {
    setLoadingMenu(true);
    if (shop.shop_id !== undefined) {
      http.get(`/foodmenu/getByShop/${shop.shop_id}`, {
        headers: { apikey: token },
      }).then((res) => {
        if (res.data.length > 0) {
          setMenu(res.data);
          setLoadingMenu(false);
        } else {
          setMenu(null);
          setLoadingMenu(false);
        }
      });
    }
  };

  const getMenuType = () => {
    if (shop.shop_id !== undefined) {
      setLoading(true);
      http.get(`/menutype/${shop.shop_id}`, { headers: { apikey: token } }).then(
        (res) => {
          if (res.data.length > 0) {
            setMenuType(res.data);
            setLoading(false);
          } else {
            setMenuType(null);
            setLoading(false);
          }
        },
      );
    }
  };

  const getMenuByTypeId = (id) => {
    setActiveCategory(id);
    setLoadingByType(true);
    http.get(`/foodmenu/${id}`).then((res) => {
      setMenu(res.data);
      setLoadingByType(false);
    }).catch((error) => {
      setLoadingByType(false);
      console.error("Unable to load products for category:", error);
    });
  };

  useEffect(() => {
    const Time = new Date().getHours() + ":" + new Date().getMinutes() + " น.";
    const DateToday = new Date().toLocaleDateString();
    setTime(Time);
    setDate(DateToday);
    handleQR();
  }, [sumPrice]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router("/");
    }
  }, []);

  useEffect(() => {
    setShopId(shop.shop_id);
  }, [shop]);

  useEffect(() => {
    if (shopId !== undefined) {
      getMenu();
      getMenuType();
    }
  }, [shopId]);

  return (
    <>
      <Container fluid className="pos-page">
        <div className="pos-page-header when-print">
          <div>
            <span className="pos-eyebrow">จุดขายหน้าร้าน</span>
            <h1>ขายสินค้า</h1>
            <p>เลือกสินค้าเพื่อเพิ่มลงในรายการสั่งซื้อ</p>
          </div>
          <div className="pos-search">
            <SearchIcon />
            <Form.Control
              type="search"
              aria-label="ค้นหาสินค้า"
              placeholder="ค้นหาสินค้า..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>
        <Row className="pos-layout g-3">
          <Col md={8} className="when-print pos-menu-panel">
            <div className="menu-type">
              <div className="menu-header title">
                <h5>หมวดหมู่สินค้า</h5>
              </div>
              <div className="category-list">
                {loading ? (
                  <CircularProgress size={24} />
                ) : (
                  <>
                    <Button
                      className={`category-card ${activeCategory === "all" ? "active" : ""}`}
                      onClick={() => {
                        setActiveCategory("all");
                        getMenu();
                      }}
                    >
                      ทั้งหมด
                    </Button>
                    {menuType?.map((item) => (
                      <Button
                        key={item.id}
                        className={`category-card ${activeCategory === item.id ? "active" : ""}`}
                        onClick={() => getMenuByTypeId(item.id)}
                      >
                        {item.name}
                      </Button>
                    ))}
                  </>
                )}
              </div>
            </div>

            <div className="menu mt-3">
              <div className="menu-header title product-list-header">
                <h5>สินค้า</h5>
                {!loadingMenu && !loadingByeType && (
                  <span>{filteredMenu.length} รายการ</span>
                )}
              </div>
              <Row className="g-3">
                {loadingMenu || loadingByeType ? (
                  <center>
                    {" "}
                    <CircularProgress />
                  </center>
                ) : (
                  filteredMenu.map((item) => (
                    <Col
                      key={item.id || item.code}
                      md={4}
                      xl={3}
                      xs={6}
                      className="mb-2"
                      onClick={() => item.status === 1 && onSelectMenu(item)}
                    >
                      <FoodComponent data={item} />
                    </Col>
                  ))
                )}

                {menu === null && (
                  <>
                    <div className="text-center">
                      <Alert variant="danger">
                        ยังไม่มีรายการสินค้า สามารถเพิ่มได้ที่
                        เมนูจัดการร้านค้าของคุณ
                      </Alert>
                    </div>{" "}
                  </>
                )}
                {!loadingMenu && !loadingByeType && menu?.length > 0 && filteredMenu.length === 0 && (
                  <Col xs={12}>
                    <div className="pos-empty-search">
                      ไม่พบสินค้าที่ตรงกับ “{searchTerm}”
                    </div>
                  </Col>
                )}
              </Row>
            </div>
          </Col>

          <Col md={4} className="pos-sidebar">
            <div className="pos-cart-header">
              <div>
                <h5>รายการสั่งซื้อ</h5>
                <span>{cart.length} รายการ</span>
              </div>
              {cart.length > 0 && (
                <Button
                  variant="link"
                  className="pos-clear-cart"
                  onClick={resetCart}
                >
                  ล้างรายการ
                </Button>
              )}
            </div>
            {cart.length > 0 && (
              <>
                {queueNumber > 0 && (
                  <div className="receipt-header text-center mt-2">
                    <h6> คิวที่ {queueNumber} </h6>
                    <h6> {shop?.name}</h6>
                    <h6> ใบเสร็จรับเงิน</h6>
                    วันที่ {date} เวลา {time}
                  </div>
                )}

                <Row className="mt-4">
                  <Col md={12}>
                    <Table className="order-table table-sm">
                      <thead>
                        <tr>
                          <th style={{ padding: "4px" }}>รายการ</th>
                          <th style={{ padding: "4px", textAlign: "center" }}>
                            จำนวน
                          </th>
                          <th style={{ padding: "4px", textAlign: "right" }}>
                            ราคา
                          </th>
                          <th
                            className="when-print"
                            style={{ padding: "4px", textAlign: "center" }}
                          >
                            จัดการ
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.map((item, index) => {
                          return (
                            <tr
                              key={index}
                              style={{
                                borderBottom: "1px solid #e0e0e0",
                              }}
                            >
                              <td style={{ padding: "4px" }}>
                                {item.name}{" "}
                                {item.note !== null && "*" + item.note}
                              </td>

                              <td
                                style={{ padding: "4px", textAlign: "center" }}
                              >
                                {item.quantity}
                              </td>

                              <td
                                style={{ padding: "4px", textAlign: "right" }}
                              >
                                {formatMoney(item.price)}
                              </td>

                              <td
                                style={{ padding: "4px", textAlign: "center" }}
                              >
                                <div className="when-print">
                                  <CancelIcon
                                    onClick={() => removeCart(item.id)}
                                    style={{ color: "gray", cursor: "pointer" }}
                                  />
                                </div>
                              </td>

                            </tr>
                            
                          );
                        })}
                        {/* <tr>
                              <td colSpan={4} style={{ padding: "4px" }}>
                                รวมทั้งหมด : {sumPrice.toLocaleString("th-TH", {
                                style: "currency",
                                currency: "THB",
                              })}
                              </td>
                            </tr> */}
                      </tbody>
                    </Table>
                    <Form>
                      <Row className="order-type when-print">
                        <ButtonGroup className="w-100 mb-3 pos-order-type">
                          <Button
                            className={`order-type-button ${
                              activeTypeRecipe === "เสิร์ฟในร้าน" ? "active" : ""
                            }`}
                            onClick={() => {
                              setOrderType("เสิร์ฟในร้าน");
                              setName("ทานที่ร้าน");
                              setActiveTypeRecipe("เสิร์ฟในร้าน");
                            }}
                          >
                            ทานที่ร้าน
                          </Button>

                          <Button
                            className={`order-type-button ${
                              activeTypeRecipe === "รับเอง" ? "active" : ""
                            }`}
                            onClick={() => {
                              setOrderType("รับเอง");
                              setName("รับหน้าร้าน");
                              setActiveTypeRecipe("รับเอง");
                            }}
                          >
                            รับหน้าร้าน
                          </Button>
                        </ButtonGroup>

                        {/* <Col
                          md={12}
                          className="mt-2 mb-4"
                          style={{ marginBottom: "500px" }}
                        >
                          <Form.Control
                            type="text"
                            placeholder="ข้อมูลลูกค้า"
                            onChange={(e) => setName(e.target.value)}
                            value={name}
                          />
                        </Col> */}
                      </Row>
                    </Form>
                    {cart?.length > 0 && (
                      <Row className="mb-2">
                        <Col>
                          <div className="order-total-card when-print mb-1 text-center">
                            <span>รวมทั้งหมด</span>
                            <h5>
                              {sumPrice.toLocaleString("th-TH", {
                                style: "currency",
                                currency: "THB",
                              })}
                            </h5>
                          </div>
                        </Col>
                      </Row>
                    )}
                    <Row className="when-print sticky-bottom-mobile action-row">
                      <Col md={6} xs={6}>
                        <Button
                          className="modern-action-btn success"
                          onClick={() => {
                            saveOrder();
                          }}
                        >
                          <SaveIcon /> บันทึก
                        </Button>
                      </Col>

                      <Col md={6} xs={6}>
                        <Button
                          className="modern-action-btn danger"
                          onClick={() => {
                            resetCart();
                          }}
                        >
                          <CancelOutlinedIcon /> ยกเลิก
                        </Button>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              </>
            )}
            {cart.length === 0 && (
              <div className="pos-empty-cart">
                <div className="pos-empty-cart-icon">
                  <ShoppingCartOutlinedIcon />
                </div>
                <strong>ยังไม่มีสินค้าในรายการ</strong>
                <span>เลือกสินค้าจากเมนูเพื่อเริ่มออเดอร์</span>
              </div>
            )}
          </Col>
        </Row>
      </Container>
      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>รายการ</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={12} xs={12}>
              <Card
                style={{
                  height: "auto",
                  marginBottom: "10px",
                  padding: "10px",
                }}
              >
                <Card.Body className="p-0">
                  <Row>
                    <Col md={12}>
                      <Row>
                        <Col md={8} xs={8}>
                          <Form>
                            <Form.Control
                              type="text"
                              value={defaultMenu?.foodname}
                              placeholder="เมนู"
                              onChange={(e) =>
                                setDefaultMenu({
                                  ...defaultMenu,
                                  foodname: e.target.value,
                                })
                              }
                            />
                          </Form>
                        </Col>
                        <Col md={4} xs={4}>
                          <Button
                            style={{ border: "none" }}
                            className="btn btn-primary w-100"
                            onClick={() =>
                              setDefaultMenu({
                                ...defaultMenu,
                                foodname: defaultMenu.foodname + "พิเศษ",
                                Price: parseInt(defaultMenu.Price) + 10,
                              })
                            }
                          >
                            {" "}
                            {} พิเศษ {}
                          </Button>
                        </Col>
                      </Row>
                    </Col>

                    <Col md={12} className="mt-2">
                      <Form.Label> หมายเหตุ </Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="หมายเหตุ"
                        onChange={(e) =>
                          setDefaultMenu({
                            ...defaultMenu,
                            note: e.target.value,
                          })
                        }
                      />
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label> จำนวน </Form.Label>
                <Row>
                  <Col md={2} xs={2}>
                    <Button
                      disabled={quantity === 1}
                      onClick={() => setQuantity(quantity - 1)}
                    >
                      -
                    </Button>
                  </Col>
                  <Col md={8} xs={8}>
                    <Form.Control
                      className="w-100 text-center"
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        updateQuantity(newId, e.target.value);
                      }}
                    />
                  </Col>
                  <Col md={2} xs={2}>
                    <Button
                      onClick={() => {
                        setQuantity(quantity + 1);
                      }}
                    >
                      +
                    </Button>
                  </Col>
                </Row>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label> ราคา </Form.Label>
                <Form.Control
                  className="w-100 text-center"
                  value={defaultMenu.Price}
                  type="number"
                  onChange={(e) =>
                    setDefaultMenu({ ...defaultMenu, Price: e.target.value })
                  }
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>

        <Modal.Footer>
          <Container>
            <Row>
              <Col md={6} xs={6}>
                <Button
                  variant="success w-100"
                  onClick={() => {
                    confirmMenu();
                  }}
                >
                  <AddCircleIcon /> บันทึก
                </Button>
              </Col>
              <Col md={6} xs={6}>
                <Button variant="danger w-100" onClick={handleClose}>
                  <CancelOutlinedIcon /> ยกเลิก
                </Button>
              </Col>
            </Row>
          </Container>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Pos;
