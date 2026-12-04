import { useState, useEffect, useContext, useCallback } from "react";
import { Row, Col, Card, Button, Form, Modal,Badge } from "react-bootstrap";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import TablePagination from '@mui/material/TablePagination';
import { http } from "../../http";
import moment from "moment";
import { AuthData } from "../../ContextData";
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import Swal from 'sweetalert2';
const Stock = () => {
    const [data, setData] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [name, setName] = useState("");
    const [item, setIem] = useState(1);
    const [showCreate, setShowCreate] = useState(false);
    const { shop } = useContext(AuthData);
    const token = localStorage.getItem("token");
    const [show, setShow] = useState(false);
    const [showAdd, setShowAdd] = useState(false);
    const [stockData, setStockData] = useState("");
    const [newStock, setNewStock] = useState(1);
    const [getStock, setGetStock] = useState(1);

    const shopId = shop.shop_id
    const handleClose = () => setShow(false);
    const handleCloseAdd = () => setShowAdd(false);

    const getData = useCallback(async () => {
        if (!shopId) return;

        await http.get(`/stock?shop_id=${shopId}`)
            .then((data) => {
                if (data) {
                    setData(data.data);
                }
            })
    }, [shopId]);

    const postData = async (e) => {
        e.preventDefault();
        const body = {
            name: name,
            product_id: "",
            shop_id: shopId,
            stock_quantity: parseInt(item)
        }
        await http.post('/stock', body)
            .then((res) => {
                if (res.status === 200) {
                    Swal.fire({
                        title: 'บันทึกสำเร็จ',
                        text: 'เพิ่มสต็อกสินค้า',
                        icon: 'success',
                        confirmButtonText: 'ยืนยัน',
                        timer: 1300
                    });
                    setShowCreate(false);
                    setName("");
                    setIem(1);
                    getData();
                }
            })
    }

    const updateData = async (quantity, id) => {
        const body = {
            stock_quantity: parseInt(quantity)
        }
        await http.put('/stock/' + id, body)
            .then((res) => {
                if (res) {
                    getData();
                }
            })
    }

    const updateStock = async (e) => {
        e.preventDefault();
        //จำนวนเบิกใช้
        const oldItem = parseInt(stockData.stock_quantity)

        let totalGet = parseInt(oldItem - getStock);

        const body = {
            stock_quantity: totalGet
        }
        await http.put('/stock/' + stockData.id, body)
            .then((res) => {
                if (res) {
                    getData();
                    handleClose();
                }
            })
    }

    const updateAddStock = async (e) => {
        e.preventDefault();
        //จำนวนรับเข้า 
        const oldItemNew = parseInt(stockData.stock_quantity)
        const totalNew = parseInt(oldItemNew + newStock);
        const body = {
            stock_quantity: totalNew
        }
        await http.put(`/stock/ ${stockData.id}`, body)
            .then((res) => {
                if (res) {
                    getData();
                    handleCloseAdd();
                }
            })
    }

    const deleteData = async (id) => {
        Swal.fire({
            title: 'คุณแน่ใจหรือไม่?',
            text: 'คุณต้องการลบข้อมูลนี้หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'ใช่, ลบเลย',
            cancelButtonText: 'ยกเลิก'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await http.delete(`/stock/${id}`, {
                        headers: { 'apikey': token }
                    });
                    if (res) {
                        getData();
                        Swal.fire({
                            title: 'ลบข้อมูล',
                            text: 'ลบข้อมูลสำเร็จ',
                            icon: 'success',
                            confirmButtonText: 'ยืนยัน',
                            timer: 1300
                        });
                    }
                } catch (error) {
                    Swal.fire({
                        title: 'เกิดข้อผิดพลาด',
                        text: 'ไม่สามารถลบข้อมูลได้',
                        icon: 'error',
                        confirmButtonText: 'ตกลง'
                    });
                }
            }
        });
    };

    const onClickRow = (row) => {
        setShow(true);
        setStockData(row)
    }

    const onClickRowAdd = (row) => {
        setShowAdd(true);
        setStockData(row)
    }

    useEffect(() => {
        getData();
    }, [getData])

    useEffect(() => {
        const lastPage = Math.max(0, Math.ceil(data.length / rowsPerPage) - 1);
        if (page > lastPage) {
            setPage(lastPage);
        }
    }, [data.length, page, rowsPerPage]);

    return (
        <>
            <Card className="mt-4">


                <Card.Body>
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
                        <Card.Title className="mb-0">จัดการสต๊อกสินค้า</Card.Title>
                        <Button className="align-self-start align-self-sm-auto" onClick={() => setShowCreate(true)}>
                            <AddIcon /> เพิ่มสินค้า
                        </Button>
                    </div>

                    <TableContainer component={Paper} className="mt-3">
                        <Table
                            sx={{
                                minWidth: 650,
                                '& .MuiTableCell-root': {
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    padding: { xs: '8px', sm: '12px' }
                                },
                                '& .MuiTableHead-root .MuiTableCell-root': {
                                    color: '#fff',
                                    fontWeight: 'bold'
                                },
                                '& .MuiTableCell-root .btn': {
                                    fontSize: '0.875rem',
                                    fontWeight: 600
                                }
                            }}
                            aria-label="simple table"
                        >
                            <TableHead>
                                <TableRow sx={{ backgroundColor: '#1976d2' }}>
                                    <TableCell>ลำดับ</TableCell>
                                    <TableCell align="left">รายการ</TableCell>
                                    
                                    <TableCell align="left">จำนวนคงเหลือ</TableCell>
                                    <TableCell align="left">จัดการ</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => (
                                    <TableRow
                                        key={row.account_id}
                                        sx={{
                                            '&:nth-of-type(odd)': { backgroundColor: '#f9f9f9' },
                                            '&:hover': { backgroundColor: '#e3f2fd' },
                                            '&:last-child td, &:last-child th': { border: 0 },
                                            transition: 'background-color 0.2s'
                                        }}
                                    >
                                        <TableCell component="th" scope="row">
                                            {page * rowsPerPage + index + 1}
                                        </TableCell> 
                                          <TableCell align="left">{row.name}</TableCell>
                                        
                                        <TableCell align="left">

                                           <Badge bg={row.stock_quantity > 0 ? "primary" : "danger"}> {row.stock_quantity} </Badge>
                                        </TableCell>
                                        <TableCell align="left">
                                            <div className="d-flex flex-column flex-sm-row gap-2">
                                                <Button variant="success" onClick={() => onClickRowAdd(row)}> <AddIcon /> รับเข้าสินค้า </Button>
                                                <Button variant="primary" onClick={() => onClickRow(row)}> <RemoveIcon /> เบิกใช้ </Button>
                                                <Button variant="danger" onClick={() => deleteData(row.id)} > <DeleteIcon /> ลบ</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>

                                ))}
                            </TableBody>
                        </Table>
                        <TablePagination
                            component="div"
                            count={data.length}
                            page={page}
                            onPageChange={(event, newPage) => setPage(newPage)}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={(event) => {
                                setRowsPerPage(parseInt(event.target.value, 10));
                                setPage(0);
                            }}
                            rowsPerPageOptions={[10, 25, 50]}
                            labelRowsPerPage="หน้า"
                            labelDisplayedRows={({ from, to, count }) => `${from}-${to} จาก ${count}`}
                            sx={{
                                '& .MuiTablePagination-toolbar': {
                                    flexWrap: { xs: 'wrap', sm: 'nowrap' },
                                    justifyContent: 'flex-start',
                                    padding: { xs: '8px', sm: '0 16px' }
                                },
                                '& .MuiTablePagination-spacer': {
                                    display: 'none'
                                },
                                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                    fontSize: { xs: '0.85rem', sm: '0.875rem' }
                                }
                            }}
                        />

                    </TableContainer>
                </Card.Body>
            </Card>

            <Modal show={showCreate} onHide={() => setShowCreate(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>เพิ่มสินค้าในสต็อก</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form id="create-stock-form" onSubmit={postData}>
                        <Form.Group className="mb-3">
                            <Form.Label>ชื่อสินค้า</Form.Label>
                            <Form.Control
                                required
                                autoFocus
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="ชื่อสินค้า"
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>จำนวน</Form.Label>
                            <Form.Control
                                required
                                min="1"
                                type="number"
                                value={item}
                                onChange={(e) => setIem(e.target.value)}
                                placeholder="จำนวน"
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button form="create-stock-form" type="submit" variant="success">
                        บันทึก
                    </Button>
                    <Button variant="secondary" onClick={() => setShowCreate(false)}>
                        ยกเลิก
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal size="lg" show={show} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>ปรับปรุงสต็อกสินค้า-เบิกใช้</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form id="addmenu" onSubmit={(e) => updateStock(e)}>
                        <Row>
                            <Col md={12} xs={12}>
                                <Card style={{ height: 'auto', marginBottom: '10px', padding: '10px' }}>
                                    <Card.Body className='p-0'>
                                        <Row>
                                            <Col md={6} xs={6}>
                                                <Form.Group>
                                                    <Form.Label>
                                                        รายการ

                                                    </Form.Label>
                                                    <Form.Control value={stockData.name} />
                                                </Form.Group>

                                            </Col>
                                            <Col md={6}
                                                xs={6}
                                            >
                                                <Form.Group>
                                                    <Form.Label>
                                                        จำนวนคงเหลือ

                                                    </Form.Label>
                                                    <Form.Control readOnly value={stockData.stock_quantity} />
                                                </Form.Group>
                                            </Col>

                                            <Col md={12} xs={12} className="mt-2">

                                                <Form.Group>
                                                    <Form.Label>
                                                        จำนวนเบิกใช้

                                                    </Form.Label>
                                                    <Form.Control value={getStock} onChange={(e) => setGetStock(e.target.value)} />
                                                </Form.Group>


                                            </Col>

                                        </Row>

                                    </Card.Body>


                                </Card>

                            </Col>


                        </Row>
                    </Form>
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        form="addmenu"
                        type="submit"
                        variant="success"
                    >
                        บันทึก
                    </Button>
                    <Button variant="danger" onClick={handleClose}>
                        ยกเลิก
                    </Button>
                </Modal.Footer>


            </Modal>
            <Modal size="lg" show={showAdd} onHide={handleCloseAdd}>
                <Modal.Header closeButton>
                    <Modal.Title>ปรับปรุงสต็อกสินค้า-รับเข้าสินค้า</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form id="add-menu" onSubmit={(e) => updateAddStock(e)}>
                        <Row>
                            <Col md={12} xs={12}>
                                <Card style={{ height: 'auto', marginBottom: '10px', padding: '10px' }}>
                                    <Card.Body className='p-0'>
                                        <Row>
                                            <Col md={6} xs={6}>
                                                <Form.Group>
                                                    <Form.Label>
                                                        รายการ

                                                    </Form.Label>
                                                    <Form.Control value={stockData.name} />
                                                </Form.Group>

                                            </Col>
                                            <Col md={6}
                                                xs={6}
                                            >
                                                <Form.Group>
                                                    <Form.Label>
                                                        จำนวนคงเหลือ

                                                    </Form.Label>
                                                    <Form.Control readOnly value={stockData.stock_quantity} />
                                                </Form.Group>
                                            </Col>

                                            <Col md={12} xs={12} className="mt-2">

                                                <Form.Group>
                                                    <Form.Label>
                                                        จำนวนรับเข้า

                                                    </Form.Label>
                                                    <Form.Control value={newStock} onChange={(e) => setNewStock(parseInt(e.target.value))} />
                                                </Form.Group>


                                            </Col>

                                        </Row>

                                    </Card.Body>


                                </Card>

                            </Col>


                        </Row>
                    </Form>
                </Modal.Body>

                <Modal.Footer>
                    <Button
                        form="add-menu"
                        type="submit"
                        variant="success"
                    >
                        บันทึก
                    </Button>
                    <Button variant="danger" onClick={handleCloseAdd}>
                        ยกเลิก
                    </Button>
                </Modal.Footer>


            </Modal>

        </>
    )

}
export default Stock;