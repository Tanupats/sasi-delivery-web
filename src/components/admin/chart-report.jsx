import { Card, Table, Badge, Button, Form, InputGroup, Modal } from "react-bootstrap";
import { useEffect, useRef, useState } from "react";
import { http } from "../../http";
import Swal from "sweetalert2";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

const getToday = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const formatMonth = (value) => {
  const [year, month] = value.split("-");
  return new Intl.DateTimeFormat("th-TH", {
    month: "long",
    year: "numeric",
  }).format(new Date(Number(year), Number(month) - 1, 1));
};

const SalesChart = () => {
  const [dayRows, setDayRows] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [searchedMonth, setSearchedMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [savingSummary, setSavingSummary] = useState(false);
  const [loadingSummaryData, setLoadingSummaryData] = useState(false);
  const [deletingSummaryId, setDeletingSummaryId] = useState(null);
  const summaryRequestId = useRef(0);
  const [summaryForm, setSummaryForm] = useState({
    summary_date: getToday(),
    sales_amount: "",
    expense_amount: "",
  });

  const formatMoney = (value) =>
    new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      maximumFractionDigits: 2,
    }).format(value || 0);

  const formatBalancePercentage = (balance, sales) =>
    sales > 0 ? `${((balance / sales) * 100).toFixed(2)}%` : "-";

  const getBalanceRating = (balance, sales) => {
    if (sales <= 0) return { label: "-", variant: "secondary" };

    const percentage = (balance / sales) * 100;
    if (percentage > 40) return { label: "ดีมาก", variant: "success" };
    if (percentage >= 40) return { label: "ดี", variant: "primary" };
    return { label: "แย่", variant: "danger" };
  };

  const toNumber = (value) => {
    const number = Number(
      typeof value === "string" ? value.replace(/,/g, "") : value,
    );
    return Number.isFinite(number) ? number : 0;
  };
  const formatAmountInput = (value) => {
    const [integerPart, decimalPart] = String(value).split(".");
    const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decimalPart === undefined
      ? groupedInteger
      : `${groupedInteger}.${decimalPart}`;
  };
  const handleAmountChange = (field, value) => {
    const normalizedValue = value.replace(/,/g, "");
    if (!/^\d*\.?\d*$/.test(normalizedValue)) return;

    setSummaryForm((form) => ({
      ...form,
      [field]: formatAmountInput(normalizedValue),
    }));
  };
  const summaryBalance =
    toNumber(summaryForm.sales_amount) - toNumber(summaryForm.expense_amount);

  const visibleRows = searchedMonth
    ? dayRows.filter(
        (row) => String(row.summary_date ?? "").slice(0, 7) === searchedMonth,
      )
    : dayRows;

  const { sales: totalSales, expense: totalExpense } = visibleRows.reduce(
    (acc, row) => ({
      sales: acc.sales + toNumber(row.sales_amount),
      expense: acc.expense + toNumber(row.expense_amount),
    }),
    { sales: 0, expense: 0 },
  );
  const totalBalance = totalSales - totalExpense;
  const totalRating = getBalanceRating(totalBalance, totalSales);

  const formatDate = (value) => {
    if (!value) return "-";
    const datePart = String(value).slice(0, 10);
    const [year, month, day] = datePart.split("-");
    return year && month && day ? `${day}/${month}/${year}` : datePart;
  };

  const getReport = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");

    try {
      const res = await http.get("/report-balance", { headers: { apikey: token } });
      const payload = res?.data?.data ?? res?.data;
      if (payload?.status === false) {
        throw new Error(payload.msg || "ไม่สามารถโหลดข้อมูลรายงานได้");
      }
      const rows = Array.isArray(payload) ? payload : payload?.rows ?? [];

      setDayRows(rows);
    } catch {
      setError("ไม่สามารถโหลดข้อมูลรายงานได้");
    } finally {
      setLoading(false);
    }
  }

  const deleteSummary = async (id) => {
    if (id == null) {
      await Swal.fire({
        icon: "error",
        title: "ลบข้อมูลไม่สำเร็จ",
        text: "ไม่พบรหัสสรุปยอดที่ต้องการลบ",
        confirmButtonText: "ตกลง",
      });
      return;
    }

    const result = await Swal.fire({
      title: "ยืนยันการลบสรุปยอด?",
      text: "ข้อมูลสรุปยอดรายการนี้จะถูกลบ",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "ลบข้อมูล",
      cancelButtonText: "ยกเลิก",
    });
    if (!result.isConfirmed) return;

    setDeletingSummaryId(id);
    try {
      const token = localStorage.getItem("token");
      const res = await http.delete(`/report-balance/${id}`, {
        headers: { apikey: token },
      });
      if (!res?.status || res.status >= 400 || res.data?.status === false) {
        throw new Error(
          res?.data?.msg || "ไม่สามารถลบข้อมูลสรุปยอดได้",
        );
      }

      await getReport();
      await Swal.fire({
        icon: "success",
        title: "ลบข้อมูลสำเร็จ",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (deleteError) {
      console.error("Error deleting sales summary:", deleteError);
      await Swal.fire({
        icon: "error",
        title: "ลบข้อมูลไม่สำเร็จ",
        text:
          deleteError?.response?.data?.msg ||
          deleteError.message ||
          "ไม่สามารถลบข้อมูลสรุปยอดได้",
        confirmButtonText: "ตกลง",
      });
    } finally {
      setDeletingSummaryId(null);
    }
  };

  const handleSaveSummary = async (event) => {
    event.preventDefault();
    const salesAmount = Number(summaryForm.sales_amount.replace(/,/g, ""));
    const expenseAmount = Number(summaryForm.expense_amount.replace(/,/g, ""));

    if (
      !summaryForm.summary_date ||
      summaryForm.sales_amount === "" ||
      summaryForm.expense_amount === "" ||
      !Number.isFinite(salesAmount) ||
      !Number.isFinite(expenseAmount) ||
      salesAmount < 0 ||
      expenseAmount < 0
    ) {
      await Swal.fire({
        icon: "warning",
        title: "ข้อมูลไม่ครบถ้วน",
        text: "กรุณากรอกวันที่ ยอดขาย และค่าใช้จ่ายให้ถูกต้อง",
        confirmButtonText: "ตกลง",
      });
      return;
    }

    setSavingSummary(true);
    try {
      const token = localStorage.getItem("token");
      const res = await http.post(
        "/report-balance",
        {
          summary_date: new Date(
            `${summaryForm.summary_date}T00:00:00.000Z`,
          ).toISOString(),
          sales_amount: salesAmount,
          expense_amount: expenseAmount,
        },
        { headers: { apikey: token } },
      );

      if (!res?.status || res.status >= 400 || res.data?.status === false) {
        throw new Error(
          res?.data?.msg || res?.response?.data?.msg || "ไม่สามารถบันทึกสรุปยอดได้",
        );
      }

      setShowSummaryModal(false);
      setSummaryForm({
        summary_date: getToday(),
        sales_amount: "",
        expense_amount: "",
      });
      await getReport();
      await Swal.fire({
        icon: "success",
        title: "บันทึกสรุปยอดสำเร็จ",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (saveError) {
      await Swal.fire({
        icon: "error",
        title: "บันทึกไม่สำเร็จ",
        text: saveError.message || "ไม่สามารถบันทึกสรุปยอดได้",
        confirmButtonText: "ตกลง",
      });
    } finally {
      setSavingSummary(false);
    }
  };

  useEffect(() => {
    getReport();
  }, []);

  const loadSummaryForDate = async (summaryDate) => {
    const requestId = ++summaryRequestId.current;
    const shopId = localStorage.getItem("shopId");

    if (!summaryDate || !shopId) {
      setLoadingSummaryData(false);
      return;
    }

    setLoadingSummaryData(true);
    try {
      const token = localStorage.getItem("token");
      const [salesRes, expenseRes] = await Promise.all([
        http.post(
          "/bills/searchByDate",
          { startDate: summaryDate, shop_id: shopId },
          { headers: { apikey: token } },
        ),
        http.get(`/account?date=${summaryDate}&shop_id=${shopId}`),
      ]);
      const expenseAmount = expenseRes.data.reduce(
        (total, row) => total + Number(row.total),
        0,
      );
      if (requestId === summaryRequestId.current) {
        setSummaryForm((form) => ({
          ...form,
          sales_amount: formatAmountInput(String(salesRes.data.total ?? 0)),
          expense_amount: formatAmountInput(String(expenseAmount)),
        }));
      }
    } catch (fetchError) {
      if (requestId === summaryRequestId.current) {
        await Swal.fire({
          icon: "error",
          title: "ดึงข้อมูลไม่สำเร็จ",
          text:
            fetchError?.response?.data?.msg ||
            "ไม่สามารถดึงยอดขายและค่าใช้จ่ายของวันที่เลือกได้",
          confirmButtonText: "ตกลง",
        });
      }
    } finally {
      if (requestId === summaryRequestId.current) {
        setLoadingSummaryData(false);
      }
    }
  };

  const openSummaryModal = async () => {
    const summaryDate = getToday();
    const shopId = localStorage.getItem("shopId");

    if (!shopId) {
      await Swal.fire({
        icon: "info",
        title: "กำลังโหลดข้อมูลร้านค้า",
        text: "กรุณารอสักครู่แล้วลองอีกครั้ง",
        confirmButtonText: "ตกลง",
      });
      return;
    }

    setSummaryForm({
      summary_date: summaryDate,
      sales_amount: "",
      expense_amount: "",
    });
    setShowSummaryModal(true);
    loadSummaryForDate(summaryDate);
  };

  return (
    <Card className="mt-3 shadow-sm border-0" style={{ overflow: "hidden" }}>
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h5 className="mb-1">สรุปรายวัน</h5>
            <p className="text-muted mb-0">แสดงรายได้ รายจ่าย และเงินสดคงเหลือในแต่ละวัน</p>
            <Button
              className="mt-2"
              variant="primary"
              onClick={openSummaryModal}
            >
              บันทึกสรุปยอดขาย - ค่าใช้จ่าย
            </Button>
          </div>
        
        </div>

        <Form
          className="sales-month-search"
          onSubmit={(event) => {
            event.preventDefault();
            setSearchedMonth(selectedMonth);
          }}
        >
          <div className="sales-month-search-copy">
            <strong>ค้นหาข้อมูลยอดขายรายเดือน</strong>
           
          </div>
          <div className="sales-month-search-controls">
            <Form.Group
              controlId="sales-report-month"
              className="sales-month-search-field"
            >
              <Form.Label>เลือกเดือน</Form.Label>
              <Form.Control
                type="month"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
              />
            </Form.Group>
            <div className="sales-month-search-actions">
              <Button type="submit" variant="primary" disabled={!selectedMonth}>
                ค้นหา
              </Button>
              <Button
                type="button"
                variant="outline-secondary"
                onClick={() => {
                  setSelectedMonth("");
                  setSearchedMonth("");
                }}
              >
                แสดงทั้งหมด
              </Button>
            </div>
          </div>
        </Form>

        {searchedMonth && !loading && !error && visibleRows.length > 0 && (
          <section className="sales-month-overview" aria-live="polite">
            <h6>สรุปยอดประจำเดือน {formatMonth(searchedMonth)}</h6>
            <div className="sales-month-overview-cards">
              <div className="sales-month-metric sales-month-metric-sales">
                <span>ยอดขายรวม</span>
                <strong>{formatMoney(totalSales)}</strong>
              </div>
              <div className="sales-month-metric sales-month-metric-expenses">
                <span>รายจ่ายรวม</span>
                <strong>{formatMoney(totalExpense)}</strong>
              </div>
              <div
                className={`sales-month-metric sales-month-metric-balance ${
                  totalBalance < 0 ? "is-negative" : ""
                }`}
              >
                <span>คงเหลือสุทธิ</span>
                <strong>{formatMoney(totalBalance)}</strong>
              </div>
            </div>
          </section>
        )}

        <div className="table-responsive sales-summary-table-wrap">
          <Table
            bordered
            hover
            striped
            className="align-middle mb-0 sales-summary-table"
          >
            <thead className="sales-summary-table-head">
              <tr>
                <th>วันที่</th>
                <th className="text-end">รายได้</th>
                <th className="text-end">รายจ่าย</th>
                <th className="text-end">เงินสดคงเหลือ</th>
                <th className="text-end">คิดเป็น (% ของยอดขาย)</th>
                <th className="text-center">สถานะ</th>
                <th className="text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              )}
              {!loading && error && (
                <tr>
                  <td colSpan={7} className="text-center text-danger py-4">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    {searchedMonth
                      ? "ไม่พบข้อมูลรายงานในเดือนที่เลือก"
                      : "ไม่พบข้อมูลรายงาน"}
                  </td>
                </tr>
              )}
              {!loading && visibleRows.map((row, index) => {
                let sales = toNumber(row.sales_amount);
                let expense = toNumber(row.expense_amount);
                let balance = sales - expense;
                const rating = getBalanceRating(balance, sales);
                return (
                  <tr key={`${row.id ?? row.summary_date}-${index}`}>
                    <td>
                      <div className="fw-semibold">{formatDate(row.summary_date)}</div>
                      <small className="text-muted">ดูข้อมูลการขาย</small>
                    </td>
                    <td className="text-end text-success fw-semibold">
                      {formatMoney(sales)}
                    </td>
                    <td className="text-end text-danger fw-semibold">
                      {formatMoney(expense)}
                    </td>
                    <td className="text-end fw-bold sales-balance-positive">
                      {formatMoney(balance)}
                    </td>
                    <td className="text-end">
                      {formatBalancePercentage(balance, sales)}
                    </td>
                    <td className="text-center">
                      <Badge bg={rating.variant} pill>
                        {rating.label}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button
                        type="button"
                        variant="outline-danger"
                        size="sm"
                        aria-label={`ลบสรุปยอดวันที่ ${formatDate(row.summary_date)}`}
                        title="ลบสรุปยอด"
                        disabled={deletingSummaryId != null || row.id == null}
                        onClick={() => deleteSummary(row.id)}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {visibleRows.length > 0 && (
                <tr className="sales-summary-total-row fw-bold">
                  <td>รวม</td>
                  <td className="text-end text-success">{formatMoney(totalSales)}</td>
                  <td className="text-end text-danger">{formatMoney(totalExpense)}</td>
                  <td className="text-end sales-balance-positive">
                    {formatMoney(totalBalance)}
                  </td>
                  <td className="text-end">
                    {formatBalancePercentage(totalBalance, totalSales)}
                  </td>
                  <td className="text-center">
                    <Badge bg={totalRating.variant} pill>
                      {totalRating.label}
                    </Badge>
                  </td>
                  <td />
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
      <Modal
        show={showSummaryModal}
        onHide={() => {
          if (!savingSummary) setShowSummaryModal(false);
        }}
        centered
      >
        <Form onSubmit={handleSaveSummary}>
          <Modal.Header closeButton>
            <Modal.Title>บันทึกสรุปยอด - ค่าใช้จ่าย</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>วันที่</Form.Label>
              <Form.Control
                type="date"
                required
                value={summaryForm.summary_date}
                onChange={(event) => {
                  const summaryDate = event.target.value;
                  setSummaryForm((form) => ({
                    ...form,
                    summary_date: summaryDate,
                    sales_amount: "",
                    expense_amount: "",
                  }));
                  loadSummaryForDate(summaryDate);
                }}
              />
              {loadingSummaryData && (
                <Form.Text className="text-muted">กำลังดึงยอดขายและรายจ่าย...</Form.Text>
              )}
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>ยอดขาย (บาท)</Form.Label>
              <InputGroup>
                <Form.Control
                  type="text"
                  inputMode="decimal"
                  required
                  value={summaryForm.sales_amount}
                  onChange={(event) =>
                    handleAmountChange("sales_amount", event.target.value)
                  }
                />
                <InputGroup.Text>บาท</InputGroup.Text>
              </InputGroup>
            </Form.Group>
            <Form.Group>
              <Form.Label>ค่าใช้จ่าย (บาท)</Form.Label>
              <InputGroup>
                <Form.Control
                  type="text"
                  inputMode="decimal"
                  required
                  value={summaryForm.expense_amount}
                  onChange={(event) =>
                    handleAmountChange("expense_amount", event.target.value)
                  }
                />
                <InputGroup.Text>บาท</InputGroup.Text>
              </InputGroup>
            </Form.Group>
            <div
              className={`mt-3 p-3 rounded-3 border ${
                summaryBalance >= 0
                  ? "bg-success-subtle border-success-subtle"
                  : "bg-danger-subtle border-danger-subtle"
              }`}
              aria-live="polite"
            >
              <div className="text-muted small">เงินสดคงเหลือ (ยอดขาย - ค่าใช้จ่าย)</div>
              <div
                className={`fs-4 fw-bold ${
                  summaryBalance >= 0 ? "text-success" : "text-danger"
                }`}
              >
                {formatMoney(summaryBalance)}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="justify-content-between">
            <Button
              type="submit"
              variant="primary"
              className="px-4 rounded-pill shadow-sm"
              disabled={savingSummary || loadingSummaryData}
            >
              {savingSummary ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
            <Button
              variant="outline-secondary"
              className="px-4 rounded-pill"
              onClick={() => setShowSummaryModal(false)}
              disabled={savingSummary}
            >
              ยกเลิก
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Card>
  );
};

export default SalesChart;
