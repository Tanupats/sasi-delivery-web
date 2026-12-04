import React, { useState, useEffect, useContext, useCallback } from "react";
import { Row, Col, Form, Button, Card } from 'react-bootstrap'
import { http } from "../../http";
import { AuthData } from "../../ContextData";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import DeleteIcon from '@mui/icons-material/Delete';
import moment from "moment";
import Swal from 'sweetalert2';
const Accounting = () => {
    const { shop } = useContext(AuthData);
    const [data, setData] = useState([]);
    const [stockItems, setStockItems] = useState([]);
    const [outcome, setOutcome] = useState(0);
    const token = localStorage.getItem("token");
    const [listname, setListName] = useState("");
    const [isCustomItem, setIsCustomItem] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [Price, setPrice] = useState("");
    //const [weight, setWeight] = useState(0.0);
    const [date, setDate] = useState(moment(new Date()).format('YYYY-MM-DD'))
    const [tempItems, setTempItems] = useState([]);
    const { shop_id } = shop;

    const addItem = (e) => {
        e.preventDefault();
        if (!listname.trim() || quantity <= 0 || Price <= 0) {
            Swal.fire({
                title: 'ข้อมูลไม่ครบถ้วน',
                text: 'กรุณากรอกรายการ จำนวน และราคาให้ครบถ้วน',
                icon: 'warning',
                confirmButtonText: 'ตกลง',
            });
            return;
        }
        const quantityValue = parseFloat(quantity);
        const priceValue = parseFloat(Price);
        const sum = quantityValue * priceValue;
        
        const newItem = {
            listname: listname,
            quantity: String(quantityValue),
            Price: String(priceValue),
            total: sum,
            date_account: new Date(date).toISOString(),
            shop_id: shop_id,
        };
        
        setTempItems([...tempItems, newItem]);
        setListName("");
        setIsCustomItem(false);
        setQuantity(1);
        setPrice(0);
    };

    const removeTempItem = (index) => {
        const updated = tempItems.filter((_, i) => i !== index);
        setTempItems(updated);
    };

    const updateTempItem = (index, field, value) => {
        setTempItems((items) => items.map((item, itemIndex) => {
            if (itemIndex !== index) return item;

            const updatedItem = { ...item, [field]: value };
            if (field === "quantity" || field === "Price") {
                updatedItem.total = Number(updatedItem.quantity) * Number(updatedItem.Price);
            }
            return updatedItem;
        }));
    };

    const saveAllOutcome = async () => {
        if (tempItems.length === 0) {
            Swal.fire({
                title: 'ไม่มีรายการ',
                text: 'กรุณาเพิ่มรายการก่อน',
                icon: 'warning',
                confirmButtonText: 'ตกลง',
            });
            return;
        }

        const hasInvalidItem = tempItems.some((item) =>
            !item.listname.trim() ||
            !Number.isFinite(Number(item.quantity)) ||
            Number(item.quantity) <= 0 ||
            !Number.isFinite(Number(item.Price)) ||
            Number(item.Price) <= 0
        );
        if (hasInvalidItem) {
            Swal.fire({
                title: 'ข้อมูลไม่ถูกต้อง',
                text: 'กรุณาตรวจสอบรายการ จำนวน และราคาให้มากกว่า 0',
                icon: 'warning',
                confirmButtonText: 'ตกลง',
            });
            return;
        }

        try {
            for (const item of tempItems) {
                await http.post('/account', {
                    ...item,
                    quantity: Number(item.quantity),
                    Price: Number(item.Price),
                    total: Number(item.quantity) * Number(item.Price),
                });
            }
            Swal.fire({
                title: 'บันทึกข้อมูลสำเร็จ!',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
              
            });
            setTempItems([]);
            await getData();
        } catch (error) {
            console.error('Error saving records:', error);
            Swal.fire({
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถบันทึกข้อมูลได้',
                icon: 'error',
                confirmButtonText: 'ตกลง',
            });
        }
    };

    const getData = useCallback(async () => {
        if (!shop_id) return;

        let total = 0;
        await http.get(`/account?date=${date}&shop_id=${shop_id}`)
            .then((data) => {
                if (data) {
                    setData(data.data);
                    data.data.map((item) => {

                        total += parseFloat(item.total);
                    })
                    setOutcome(total);
                }
            })
    }, [date, shop_id]);

    const getStockItems = useCallback(async () => {
        if (!shop_id) return;

        try {
            const response = await http.get(`/stock?shop_id=${shop_id}`);
            setStockItems(response.data);
        } catch (error) {
            console.error('Error loading stock items:', error);
            Swal.fire({
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถโหลดรายการสินค้าในสต็อกได้',
                icon: 'error',
                confirmButtonText: 'ตกลง',
            });
        }
    }, [shop_id]);

    const deleteOutcome = async (id) => {
        try {
            // แสดง Swal เพื่อยืนยันการลบ
            const result = await Swal.fire({
                title: 'ยืนยันการลบ?',
                text: 'คุณต้องการลบข้อมูลนี้หรือไม่!',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'ใช่, ลบเลย!',
                cancelButtonText: 'ยกเลิก',
            });

            if (result.isConfirmed) {
                // หากผู้ใช้กดยืนยัน
                await http.delete(`/account/${id}`);
                await getData();
                Swal.fire({
                    title: 'ลบข้อมูลสำเร็จ!',
                    icon: 'success',
                    timer: 1500,
                    showConfirmButton: false,
                });
            }
        } catch (error) {
            console.error('Error deleting the record:', error);
            Swal.fire({
                title: 'เกิดข้อผิดพลาด',
                text: 'ไม่สามารถลบข้อมูลได้',
                icon: 'error',
                confirmButtonText: 'ตกลง',
            });
        }
    };

    const geOutcome = async () => {
        await http.get(`/account/outcome?shop_id=${shop_id}`)
            .then(res => {
                if (res.data._sum.total !== null) {
                    setOutcome(res.data._sum.total)
                }
            })
    }

    const updateAccountId = async (id, value) => {
        await http.put(`/account/${id}`, { listname: value })
            .then(res => {
                if (res.status === 200) {
                    getData()
                }
            })
    }

    useEffect(() => {
        getData();
    }, [getData])

    useEffect(() => {
        getStockItems();
    }, [getStockItems]);

    return (<>
        <div className="container" >

        <Card className="mt-4" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.1)', borderRadius: '8px' }}>
            <Card.Body>
                <Card.Title style={{ color: '#333', fontWeight: 'bold', marginBottom: '20px' }}>
                    เพิ่มรายการค่าใช้จ่าย
                </Card.Title>
                <Form onSubmit={(e) => addItem(e)}>
                    <Row>
                <Col md={3}>
                    <Form.Label> วันที่ </Form.Label>  <Form.Control
                        value={date}
                        type="date" onChange={(e) => setDate(e.target.value)} />
                </Col>
                <Col md={12}>
                    <Form.Group className="mb-2 mt-2">
                        <Form.Label> รายการ </Form.Label>
                        <Form.Select
                            required
                            value={isCustomItem ? "__custom_item__" : listname}
                            onChange={(e) => {
                                const selectedItem = e.target.value;
                                const customSelected = selectedItem === "__custom_item__";
                                setIsCustomItem(customSelected);
                                setListName(customSelected ? "" : selectedItem);
                            }}
                        >
                            <option value="">เลือกรายการสินค้า</option>
                            {stockItems.map((stockItem) => (
                                <option key={stockItem.id} value={stockItem.name}>
                                    {stockItem.name}
                                </option>
                            ))}
                            <option value="__custom_item__">รายการอื่น ๆ </option>
                        </Form.Select>
                        {isCustomItem && (
                            <Form.Control
                                className="mt-2"
                                required
                                type="text"
                                value={listname}
                                placeholder="พิมพ์ชื่อรายการ"
                                onChange={(e) => setListName(e.target.value)}
                            />
                        )}
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group className="mb-2 mt-2">
                        <Form.Label> จำนวน </Form.Label>
                        <Form.Control
                            value={quantity}
                            type="number"
                            placeholder="1" onChange={(e) => setQuantity(e.target.value)} />
                    </Form.Group>
                </Col>
                <Col md={6}>
                    <Form.Group className="mb-2 mt-2">
                        <Form.Label> ราคาต่อหน่วย </Form.Label>
                        <Form.Control
                            value={Price}
                            type="number"
                            step="0.01"
                            pattern="^\d*\.?\d*$"
                            placeholder="00.00"
                            onChange={(e) => {
                                const value = e.target.value;
                                const numericValue = parseFloat(value);
                                if (!isNaN(numericValue)) {
                                    setPrice(numericValue);
                                } else {
                                    setPrice(0);
                                }
                            }}
                        />
                    </Form.Group>

                </Col>
                <Col md={6}>   <Button type="submit" variant="primary mt-4 w-50"> เพิ่มรายการ </Button></Col>
                </Row>
                </Form>
            </Card.Body>
        </Card>

        {tempItems.length > 0 && (
            <TableContainer component={Paper} className="mt-3" sx={{ boxShadow: 3, borderRadius: 2 }}>
                <h6 className="p-3" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, backgroundColor: '#f5f5f5', borderRadius: '8px 8px 0 0' }}>
                    รายการที่เพิ่มเพื่อบันทึก ({tempItems.length} รายการ)
                </h6>
                <Table sx={{ minWidth: 650 }} aria-label="temp items table">
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#1976d2' }}>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }}>ลำดับ</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="left">รายการ</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">จำนวน</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">ราคา</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">รวมเป็นเงิน</TableCell>
                            <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="center">ลบ</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tempItems.map((item, index) => (
                            <TableRow 
                                key={index}
                                sx={{ 
                                    '&:nth-of-type(odd)': { backgroundColor: '#f9f9f9' },
                                    '&:hover': { backgroundColor: '#e3f2fd' },
                                    transition: 'background-color 0.2s'
                                }}
                            >
                                <TableCell sx={{ fontWeight: 'bold' }}>{index + 1}</TableCell>
                                <TableCell align="left">
                                    <Form.Control
                                        size="sm"
                                        type="text"
                                        value={item.listname}
                                        aria-label={`รายการที่ ${index + 1}`}
                                        onChange={(e) => updateTempItem(index, "listname", e.target.value)}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <Form.Control
                                        size="sm"
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={item.quantity}
                                        aria-label={`จำนวนรายการที่ ${index + 1}`}
                                        onChange={(e) => updateTempItem(index, "quantity", e.target.value)}
                                    />
                                </TableCell>
                                <TableCell align="right">
                                    <Form.Control
                                        size="sm"
                                        type="number"
                                        min="0"
                                        step="any"
                                        value={item.Price}
                                        aria-label={`ราคาต่อหน่วยรายการที่ ${index + 1}`}
                                        onChange={(e) => updateTempItem(index, "Price", e.target.value)}
                                    />
                                </TableCell>
                                <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 'bold' }}>{item.total.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                                <TableCell align="center">
                                    <Button variant="contained" color="error" size="small" onClick={() => removeTempItem(index)}>
                                        <DeleteIcon sx={{ fontSize: '16px' }} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {tempItems.length > 0 && (
                            <TableRow sx={{ backgroundColor: '#fff3e0', fontWeight: 'bold' }}>
                                <TableCell colSpan={4} align="right" sx={{ fontWeight: 'bold', fontSize: '15px', color: '#333' }}>
                                    ยอดรวมทั้งหมด:
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '15px', color: '#d32f2f' }}>
                                    {tempItems.reduce((sum, item) => sum + item.total, 0).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
                                </TableCell>
                                <TableCell></TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                <div className="p-3" style={{ display: 'flex', gap: '10px', borderTop: '1px solid #e0e0e0' }}>
                    <Button variant="contained" color="success" onClick={saveAllOutcome} sx={{ fontWeight: 'bold' }}>
                        บันทึกข้อมูล
                    </Button>
                    <Button variant="outlined" color="inherit" onClick={() => setTempItems([])}>
                        ยกเลิก
                    </Button>
                </div>
            </TableContainer>
        )}


        <TableContainer component={Paper} className="mt-3 mb-5" sx={{ boxShadow: 3, borderRadius: 2 }}>
            <h6 className="p-3" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, backgroundColor: '#f5f5f5', borderRadius: '8px 8px 0 0' }}>
                ข้อมูลค่าใช้จ่าย
            </h6>
            <Table sx={{ minWidth: 650 }} aria-label="saved data table">
                <TableHead>
                    <TableRow sx={{ backgroundColor: '#1976d2' }}>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }}>ลำดับ</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="left">วันที่</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="left">รายการ</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">จำนวน</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">ราคา</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="right">รวมเป็นเงิน</TableCell>
                        <TableCell sx={{ color: '#fff', fontWeight: 'bold', fontSize: '14px' }} align="center">จัดการ</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {data?.length > 0 && data?.map((row, index) => (
                        <TableRow
                            key={row.account_id}
                            sx={{ 
                                '&:nth-of-type(odd)': { backgroundColor: '#f9f9f9' },
                                '&:hover': { backgroundColor: '#e3f2fd' },
                                transition: 'background-color 0.2s'
                            }}
                        >
                            <TableCell sx={{ fontWeight: 'bold' }}>{index + 1}</TableCell>
                            <TableCell align="left">{moment(row.date_account).format('YYYY-MM-DD')}</TableCell>
                            <TableCell align="left">{row.listname}</TableCell>
                            <TableCell align="right">{row.quantity?.toLocaleString('th-TH') || 0}</TableCell>
                            <TableCell align="right">{parseFloat(row.Price).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                            <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 'bold' }}>{parseFloat(row.total).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
                            <TableCell align="center">
                                <Button variant="contained" color="error" size="small" onClick={() => deleteOutcome(row.account_id)}>
                                    <DeleteIcon sx={{ fontSize: '16px' }} />
                                </Button>
                            </TableCell>
                        </TableRow> 
                    ))}
                    {data?.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={7} align="center" sx={{ padding: '40px', color: '#999', fontSize: '16px' }}>
                                ไม่มีข้อมูล
                            </TableCell>
                        </TableRow>
                    )}
                    {data?.length > 0 && (
                        <TableRow sx={{ backgroundColor: '#fff3e0', fontWeight: 'bold' }}>
                            <TableCell colSpan={5} align="right" sx={{ fontWeight: 'bold', fontSize: '15px', color: '#333' }}>
                                ค่าใช้จ่ายทั้งหมด:
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '15px', color: '#d32f2f' }}>
                                {outcome.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท
                            </TableCell>
                            <TableCell></TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
        </div>
    </>)
}
export default Accounting;