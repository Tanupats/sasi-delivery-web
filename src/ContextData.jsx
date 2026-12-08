import { createContext, useState, useEffect } from "react";
export const AuthData = createContext();
import axios from "axios";
import { showNotification } from "./utils/notification";

const getTomorrowDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

const getDeliveryDateTime = (dateString, slot) => {
  if (!dateString) return null;

  const timeMap = {
    "รอบเช้า": "10:00:00",
    "รอบบ่าย": "13:00:00",
  };
  const time = timeMap[slot] || "10:00:00";

  const dateTimeString = `${dateString}T${time}`;
  const dateObj = new Date(dateTimeString);
  return Number.isNaN(dateObj.getTime()) ? null : dateObj.toISOString();
};

function Context({ children }) {
  const messengerId = localStorage.getItem("messangerId");
  const username = localStorage.getItem("name");

  const [cart, setCart] = useState([]);
  const [toTal, setTotal] = useState(0);
  const [counterOrder, setCounterOrder] = useState(0);
  const [sumPrice, setSumPrice] = useState(0);
  const [name, setName] = useState("");
  const [orderType, setOrderType] = useState("");
  const [queue, setQueue] = useState(0);
  const [Address, setAddress] = useState("");
  const [paymentType, setPaymentType] = useState("bank_transfer");
  const [shopId, setShopId] = useState("");
  const [deliveryFee, setDeliveryFee] = useState(
    0 || localStorage.getItem("delivery_fee"),
  );
  const [deliveryDate, setDeliveryDate] = useState(getTomorrowDate());
  const [deliverySlot, setDeliverySlot] = useState("รอบเช้า");
  const [isPreorder, setIsPreorder] = useState(false);
  const [account_payment, setAccount_payment] = useState(0);
  const [promptPay, setPromptPay] = useState("");
  const [oldData, setOldData] = useState([]);
  const api_url = import.meta.env.VITE_API_URL;
  const chargedDeliveryFee = orderType === "สั่งกลับบ้าน" ? Number(deliveryFee) || 0 : 0;

  const PageAccessToken = localStorage.getItem("shop_token");
  const sendMessageToPage = async () => {
    const reportMenu = cart
      .map(
        (item) =>
          `${item.name}    ${item.note !== null ? item.note : " "} X ${item.quantity} ราคา ${item.price * item.quantity} บาท`,
      )
      .join("\n");

    const message =
      paymentType === "cash"
        ? `${reportMenu}
${orderType === "สั่งกลับบ้าน" ? `ค่าจัดส่ง : ${chargedDeliveryFee} บาท\n` : ""}รวมทั้งหมด ${sumPrice + chargedDeliveryFee} บาท`
        : `${reportMenu}
${orderType === "สั่งกลับบ้าน" ? `ค่าจัดส่ง : ${chargedDeliveryFee} บาท\n` : ""}รวมทั้งหมด ${sumPrice + chargedDeliveryFee} บาท

${account_payment}`;
    await fetch(
      `https://graph.facebook.com/v19.0/me/messages?access_token=${PageAccessToken}
`,
      {
        method: "POST",
        body: JSON.stringify({
          recipient: { id: messengerId },
          message: { text: message },
        }),
        headers: { "Content-Type": "application/json" },
      },
    );
  };

  const addToCart = (data) => {
    const itemCart = {
      id: data.id,
      name: data.foodname,
      price: data.Price,
      quantity: data.quantity,
      photo: data.img,
      note: data.note,
      shop_id: data.shop_id,
      option_menu: data.option_menu,
    };
    setCart((prevCart) => [...prevCart, itemCart]);
    showNotification.success("เพิ่มรายการสำเร็จ");
  };

  const removeCart = (id) => {
    let newCart = cart.filter((item) => item.id !== id);
    setCart(newCart);
  };

  const updateNote = (id, note) => {
    let newCart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, note: note };
      }
      return item;
    });
    setCart(newCart);
  };

  const updatePrice = (id, price) => {
    let newCart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, price: price };
      }
      return item;
    });
    setCart(newCart);
  };

  const updateQuantity = (id, qt) => {
    let newCart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, quantity: qt };
      }
      return item;
    });
    setCart(newCart);
    sumAmount();
  };

  const updateFoodName = (id, newname) => {
    let newCart = cart.map((item) => {
      if (item.id === id) {
        return { ...item, name: newname };
      }
      return item;
    });
    setCart(newCart);
  };

  const resetCart = () => setCart([]);

  const saveOrder = async () => {
    const customerName = username?.trim();

    if (!customerName && customerName === "ชื่อผู้ใช้") {
      showNotification.error(
        "กรุณาระบุชื่อก่อนสั่งอาหาร",
        "ไม่สามารถสั่งอาหารได้",
      );
      return false;
    }

    if (messengerId) {
      const body = {
        amount: sumPrice + chargedDeliveryFee,
        ordertype: orderType,
        payment_type: paymentType,
        statusOrder: "รับออเดอร์แล้ว",
        customerName,
        shop_id: shopId,
        messengerId: messengerId,
        address: Address,
        step: 1,
        delivery_fee: chargedDeliveryFee,
        delivery_date: isPreorder ? getDeliveryDateTime(deliveryDate, deliverySlot) : null,
        delivery_slot: isPreorder ? deliverySlot : null,
        lat: localStorage.getItem("lat"),
        lng: localStorage.getItem("lng"),
      };
     
      const res = await axios.post(`${api_url}/bills/order`, body);
      if (res.status === 200) {
        const id = res.data.bill_ID;
        const bodyDetails = cart.map(({ name, price, quantity, note }) => {
          return {
            bills_id: id,
            foodname: name,
            price: parseFloat(price),
            quantity: quantity,
            note: note,
            shop_id: shopId,
          };
        });

        await axios.post(`${api_url}/billsdetails`, bodyDetails);
         sendMessageToPage(messengerId);
        showNotification.success(
          "คำสั่งซื้อของคุณส่งไปยังร้านค้าแล้ว",
          "สั่งออเดอร์สำเร็จ",
        );
        setCart([]);
        return true;
      } else {
        showNotification.error(
          "ไม่สามารถสั่งอาหารได้ กรุณาลองใหม่ หรือสอบถามร้านค้า",
          "เกิดข้อผิดพลาด",
        );
        return false;
      }
    } else {
      showNotification.error(
        "กรุณาใช้งานแอพที่กล่องข้อความเพจเพื่อสั่งอาหารเท่านั้น",
        "ไม่สามารถสั่งอาหารได้",
      );
      return false;
    }
  };

  const getQueue = async () => {
    if (shopId) {
      await axios.get(`${api_url}/queues?shop_id=${shopId}`).then((res) => {
        if (res.status === 200) {
          setQueue(res.data.queues);
        }
      });
    }
  };

  const setMenuPichet = (id, data) => {
    const originalData = oldData.find((menu) => menu.id === id) || data;
    setOldData((prevData) =>
      prevData.some((menu) => menu.id === id)
        ? prevData
        : [...prevData, data],
    );

    let newCart = cart.map((item) => {
      if (item.id === id) {
        const newPrice = parseInt(originalData.price) + 10;

        return {
          ...item,
          price: newPrice,
          name: originalData.name.includes("พิเศษ")
            ? originalData.name
            : `${originalData.name}พิเศษ`,
        };
      }
      return item;
    });

    setCart(newCart);
  };

  const setMenuNormal = (id) => {
    let newCart = cart.map((item) => {
      const oldMenu = oldData.find((menu) => menu.id === id);
      if (oldMenu) {
        if (item.id === id) {
          return { ...item, price: oldMenu.price, name: oldMenu.name };
        }
      }
      return item;
    });
    setCart(newCart);
  };

  const sumAmount = () => {
    if (cart.length > 0) {
      let totalMenu = 0;
      let total = 0;
      cart.map((item) => {
        total +=   item?.quantity * item?.price;
        totalMenu += item?.quantity;
      });
      setTotal(totalMenu);
      setSumPrice(total);
    } else {
      setTotal(0);
      setSumPrice(0);
    }
  };

  useEffect(() => {
    sumAmount();
  }, [cart]);

  // useEffect(() => {
  //   getCounterOrder();
  // }, []);

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     getCounterOrder();
  //   }, 7000);

  //   return () => clearInterval(interval);
  // }, []);

  useEffect(() => {
    setCart([]);
  }, [shopId]);

  return (
    <>
      <AuthData.Provider
        value={{
          toTal,
          addToCart,
          cart,
          sumPrice,
          removeCart,
          sumAmount,
          saveOrder,
          updateNote,
          messengerId,
          queue,
          resetCart,
          setCart,
          setOrderType,
          orderType,
          setName,
          name,
          updatePrice,
          updateQuantity,
          setMenuPichet,
          setMenuNormal,
          updateFoodName,
          Address,
          setAddress,
          counterOrder,
          paymentType,
          setPaymentType,
          getQueue,
          api_url,
          setShopId,
          PageAccessToken,
          deliveryFee,
          setDeliveryFee,
          deliverySlot,
          setDeliverySlot,
          account_payment,
          setAccount_payment,
          setPromptPay,
          promptPay,
          deliveryDate,
          setDeliveryDate,
          isPreorder,
          setIsPreorder,
        }}
      >
        {children}
      </AuthData.Provider>
    </>
  );
}

export default Context;
