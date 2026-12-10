import { createContext, useState, useEffect } from "react";
export const AuthData = createContext();
import Swal from 'sweetalert2'
import { http } from "./http";
import axios from "axios";
function Context({ children }) {

    const [cart, setCart] = useState([]);
    const [toTal, setTotal] = useState(0);
    const [sumPrice, setSumPrice] = useState(0);
    const [name, setName] = useState("เสิร์ฟในร้าน");
    const [orderType, setOrderType] = useState("เสิร์ฟในร้าน");
    const [role, setRole] = useState("");
    const [queue, setQueue] = useState(0);
    const [queueNumber, setQueueNumber] = useState(0);
    const [staffName, setStaffName] = useState("");
    const [user, setUser] = useState({ name: '' });
    const [shop, setShop] = useState({});
    const [statusPrint, setStatusPrint] = useState("");
    const token = localStorage.getItem("token");
    const [Id,setId] = useState(null);
    const [orderState, setOrderState] = useState(0);
    const getUser = async () => {
        if (token) {
            try {
                await http.get('/me', { headers: { 'apikey': token } })
                    .then(res => {
                        if (res) {
                            if (res.status === 200) {
                                setUser(res.data);
                            }
                        }
                    })
            } catch (error) {
                localStorage.clear();
                window.location.href = '/';
            }
        }
    }

    const addToCart = (data) => {
        let itemCart = {
            id: data.id,
            name: data.foodname,
            price: data.Price,
            quantity: data.quantity,
            photo: data.img,
            note: data.note,
            stockId: data.stockId
        }
        if (cart.length === 0) {
            setCart([itemCart]);
        } else {
            setCart([...cart,itemCart]);
        }
    }

    const removeCart = (id) => {
        let newCart = cart.filter(item => item.id !== id);
        setCart(newCart);
    }


    const sendMessageToPage = (userid, messageText) => {
        const page_token = shop.facebook_token;
        axios.post(`https://graph.facebook.com/v19.0/me/messages?access_token=${page_token}`, {
            recipient: {
                id: userid
            },
            message: {
                text: messageText
            }
        }).then(response => {
            if (response) {
                Swal.fire({
                    title: 'ดำเนินการสำเร็จ',
                    icon: 'success',
                    timer: 1300,
                })

            }
        }).catch(error => {
            if (error) {
                Swal.fire({
                    title: 'ส่งข้อความไปยังลูกไม่สำเร็จ',
                    icon: 'error',
                })
            }
        });
    }

    const updateNote = (id, note) => {
        let newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, note: note }
            }
            return item;
        });
        setCart(newCart);
    }

    const updatePrice = (id, price) => {
        let newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, price: price }
            }
            return item;
        });
        setCart(newCart);
    }

    const updateQuantity = (id, qt) => {
        let newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, quantity: qt }
            }
            return item;
        });
        setCart(newCart);
        sumAmount();
    }

    const updateFoodName = (id, newname) => {
        let newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, name: newname }
            }
            return item;
        });
        setCart(newCart);
    }

    const printSlip = () => {
        if (cart.length > 0) {
            setStatusPrint('พิมพ์เวลา ' + new Date().getHours() + ':' + new Date().getMinutes())
            window.print();
        } else {
            Swal.fire({
                title: 'ไม่มีรายการอาหาร',
                text: 'กรุณาเลือกรายการอาหารก่อนพิมพ์',
                icon: 'error',
                confirmButtonText: 'ยืนยัน'
            })
        }
    }


    const resetCart = () => {
        setName("");
        setCart([]);
    };

    const saveOrder = async () => {
        const { shop_id } = shop;
        let id = '';
        let queueId = '';
        if (sumPrice > 0) {
            const body = {
                amount: parseInt(sumPrice),
                ordertype: orderType,
                statusOrder: "รับออเดอร์แล้ว",
                customerName: name,
                messengerId: 'pos',
                shop_id: shop_id,
                printStatus: statusPrint,
                payment_type: "bank_transfer"
            }
            await http.post(`/bills`, body, { headers: { 'apikey': token } })
                .then(res => {
                    if (res.status === 200) {
                        setId(res.data.id);
                        id = res.data.bill_ID;
                        queueId = res.data.queueNumber;
                        Swal.fire({
                            title: 'ทำรายการสำเร็จ',
                            text: 'บันทึกข้อมูลสำเร็จ',
                            icon: 'success',
                            confirmButtonText: 'ยืนยัน',
                            timer: 1300
                        })
                    }
                })

            const bodyDetails = cart.map(({ name, price, quantity, note }) => {
                return {
                    bills_id: id,
                    foodname: name,
                    price: parseInt(price),
                    quantity: quantity,
                    note: note,
                    shop_id: shop_id
                }

            })
            http.post(`/billsdetails`, bodyDetails, { headers: { 'apikey': token } })
            setQueueNumber(queueId);
            //setCart([]);
        } else {
            Swal.fire({
                title: 'ไม่มีรายการอาหาร',
                text: 'กรุณาเลือกรายการอาหาร',
                icon: 'error',
                confirmButtonText: 'ยืนยัน'
            })
        }
    }

    const setMenuPichet = (id) => {
        let newCart = cart.map(item => {
            let newPrice = parseInt(item.price) + 10;
            if (item.id === id) {
                return { ...item, price: newPrice, name: item.name + "พิเศษ" }
            }
            return item;
        });
        setCart(newCart);
    }

    const setMenuNormal = (id, defaultData) => {
        let newCart = cart.map(item => {
            if (item.id === id) {
                return { ...item, price: defaultData.Price, name: defaultData.foodname }
            }
            return item;
        });
        setCart(newCart);
    }

    const getShop = (id) => {
        if (id) {
            http.get('/shop/shop-user/' + id).then((res) => {
                const shopData = res.data[0];
                const facebookToken =
                    localStorage.getItem("page_access_token") ||
                    shopData.facebook_token ||
                    "";

                if (facebookToken) {
                    localStorage.setItem("page_access_token", facebookToken);
                }

                setShop({
                    ...shopData,
                    facebook_token: facebookToken,
                    facebook_page_id:
                        localStorage.getItem("facebook_page_id") ||
                        shopData.facebook_page_id,
                    facebook_page_name:
                        localStorage.getItem("facebook_page_name") ||
                        shopData.facebook_page_name
                });
            })
        }
    }

    const sumAmount = () => {
        if (cart.length > 0) {
            let total = 0;
            cart.map(item => {
                total += (item?.quantity * item?.price);
            })
            let totalQuantity = cart.reduce((sum, item) => sum + (item?.quantity || 0), 0);
            setTotal(totalQuantity);
            setSumPrice(total);

        } else {
            setTotal(0);
            setSumPrice(0);
        }
    }

    useEffect(() => {
        sumAmount();
    }, [cart])

    useEffect(() => {
        setStaffName(localStorage.getItem('name'));
        setRole(localStorage.getItem("role"));
    }, [])

    useEffect(() => {
        getUser();
        const userid = localStorage.getItem("userId");
        getShop(userid);
    }, [])

    return (<>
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
                name,
                queue,
                resetCart,
                setOrderType,
                orderType,
                setName,
                updatePrice,
                updateQuantity,
                setMenuPichet,
                setMenuNormal,
                updateFoodName,
                role,
                queueNumber,
                staffName,
                setStaffName,
                user,
                setUser,
                shop,
                getShop,
                setShop
                , setStatusPrint,
                Id,
                statusPrint,
                getUser,
                sendMessageToPage,
                printSlip,
                setOrderState,
                orderState
            }}>
            {children}
        </AuthData.Provider>
    </>
    );


}

export default Context;