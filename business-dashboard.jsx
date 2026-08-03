import React, { useState, useMemo } from "react";
import {
  LayoutDashboard, FileText, CreditCard, RotateCcw, Receipt, FileSpreadsheet,
  PackagePlus, PackageSearch, Users, Truck, Handshake, Boxes, UserCog,
  Plus, X, ChevronRight
} from "lucide-react";

// ---------- helpers ----------
const money = (n) =>
  "PKR " + Number(n || 0).toLocaleString("en-PK", { maximumFractionDigits: 0 });

const todayStr = () => new Date().toISOString().slice(0, 10);

const uid = (() => {
  let n = 1000;
  return () => "ID-" + n++;
})();

const statusFor = (amount, paid) => {
  if (paid <= 0) return "unpaid";
  if (paid >= amount) return "paid";
  return "partial";
};

const STATUS_STYLE = {
  paid: { bg: "#E4F3EA", text: "#1F7A46", label: "Paid" },
  partial: { bg: "#FBF0DD", text: "#9A6B10", label: "Partial" },
  unpaid: { bg: "#FBE7E7", text: "#B33232", label: "Unpaid" },
  pending: { bg: "#FBF0DD", text: "#9A6B10", label: "Pending" },
  approved: { bg: "#E4F3EA", text: "#1F7A46", label: "Approved" },
  rejected: { bg: "#FBE7E7", text: "#B33232", label: "Rejected" },
};

function Badge({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.pending;
  return (
    <span
      style={{
        background: s.bg,
        color: s.text,
        fontSize: 12,
        fontWeight: 600,
        padding: "3px 10px",
        borderRadius: 999,
        letterSpacing: 0.2,
        whiteSpace: "nowrap",
      }}
    >
      {s.label}
    </span>
  );
}

// ---------- seed data ----------
const seedInvoices = [
  { id: "INV-0002", customer: "Buner Karakar Tunnel", amount: 1500000, paid: 0, date: todayStr() },
  { id: "INV-0001", customer: "Jehan", amount: 1200000, paid: 500000, date: todayStr() },
];
const seedCustomers = [
  { id: uid(), name: "Buner Karakar Tunnel", phone: "0300-0000000", address: "Buner" },
  { id: uid(), name: "Jehan", phone: "0300-1111111", address: "Peshawar" },
];
const seedProducts = [
  { id: uid(), name: "Cement Bag 50kg", sku: "CEM-50", price: 1450, stock: 320 },
  { id: uid(), name: "Steel Bar 12mm", sku: "STL-12", price: 2650, stock: 85 },
];

// ---------- generic building blocks ----------
function Card({ children, style }) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E7E3D8",
        borderRadius: 10,
        padding: "18px 20px",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionHeader({ title, subtitle, onAdd, addLabel }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 18 }}>
      <div>
        <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#B8862E", fontWeight: 700, textTransform: "uppercase" }}>
          {subtitle}
        </div>
        <h1 style={{ margin: "4px 0 0", fontSize: 22, color: "#16324F", fontWeight: 700 }}>{title}</h1>
      </div>
      {onAdd && (
        <button
          onClick={onAdd}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "#16324F", color: "#fff", border: "none",
            padding: "9px 16px", borderRadius: 8, fontSize: 13.5, fontWeight: 600, cursor: "pointer",
          }}
        >
          <Plus size={16} /> {addLabel || "Add"}
        </button>
      )}
    </div>
  );
}

function DataTable({ columns, rows, moneyCols = [], statusCol }) {
  if (!rows.length) {
    return (
      <Card>
        <p style={{ color: "#8A8578", fontSize: 14, margin: 0, textAlign: "center", padding: "20px 0" }}>
          No records yet. Add your first entry above.
        </p>
      </Card>
    );
  }
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #E7E3D8", background: "#FBFAF6" }}>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: moneyCols.includes(c.key) ? "right" : "left",
                  padding: "10px 16px",
                  color: "#8A8578",
                  fontWeight: 600,
                  fontSize: 11,
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: i < rows.length - 1 ? "1px solid #F0EDE3" : "none" }}>
              {columns.map((c) => (
                <td
                  key={c.key}
                  style={{
                    padding: "11px 16px",
                    color: "#2B2A26",
                    textAlign: moneyCols.includes(c.key) ? "right" : "left",
                    fontVariantNumeric: moneyCols.includes(c.key) ? "tabular-nums" : "normal",
                    fontWeight: moneyCols.includes(c.key) ? 600 : 400,
                  }}
                >
                  {c.key === statusCol ? <Badge status={r[c.key]} /> : moneyCols.includes(c.key) ? money(r[c.key]) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(22,50,79,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 12, width: 420, maxWidth: "90vw", padding: 22, boxShadow: "0 12px 40px rgba(0,0,0,0.18)" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "#16324F" }}>{title}</h3>
          <button onClick={onClose} style={{ border: "none", background: "none", cursor: "pointer", color: "#8A8578" }}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 11px", border: "1px solid #DCD8CB", borderRadius: 7,
  fontSize: 13.5, marginBottom: 12, boxSizing: "border-box", fontFamily: "inherit",
};
const labelStyle = { fontSize: 12, fontWeight: 600, color: "#5B584E", marginBottom: 5, display: "block" };

function Field({ label, children }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

function AddForm({ fields, onSubmit, onClose }) {
  const [values, setValues] = useState({});
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(values);
        onClose();
      }}
    >
      {fields.map((f) => (
        <Field label={f.label} key={f.key}>
          <input
            style={inputStyle}
            type={f.type || "text"}
            required={f.required !== false}
            placeholder={f.placeholder || ""}
            onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
          />
        </Field>
      ))}
      <button
        type="submit"
        style={{
          width: "100%", background: "#16324F", color: "#fff", border: "none",
          padding: "10px 0", borderRadius: 7, fontWeight: 600, fontSize: 14, cursor: "pointer", marginTop: 4,
        }}
      >
        Save
      </button>
    </form>
  );
}

// ---------- nav ----------
const NAV = [
  { group: "Overview", items: [{ key: "dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    group: "Transactions",
    items: [
      { key: "invoices", label: "Invoices", icon: FileText },
      { key: "payments", label: "Payments", icon: CreditCard },
      { key: "returns", label: "Returns", icon: RotateCcw },
      { key: "expenses", label: "Expenses", icon: Receipt },
      { key: "quotations", label: "Quotations", icon: FileSpreadsheet },
    ],
  },
  {
    group: "Inventory",
    items: [
      { key: "stockInward", label: "Stock Inward", icon: PackagePlus },
      { key: "stockStatus", label: "Stock Status", icon: PackageSearch },
    ],
  },
  {
    group: "Masters",
    items: [
      { key: "customers", label: "Customers", icon: Users },
      { key: "suppliers", label: "Suppliers", icon: Truck },
      { key: "partners", label: "Partners", icon: Handshake },
      { key: "products", label: "Products", icon: Boxes },
    ],
  },
  { group: "HRM", items: [{ key: "employees", label: "Employees", icon: UserCog }] },
];

export default function BusinessDashboard() {
  const [page, setPage] = useState("dashboard");
  const [modal, setModal] = useState(null);

  const [invoices, setInvoices] = useState(seedInvoices);
  const [payments, setPayments] = useState([]);
  const [returns, setReturns] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [stockInward, setStockInward] = useState([]);
  const [customers, setCustomers] = useState(seedCustomers);
  const [suppliers, setSuppliers] = useState([]);
  const [partners, setPartners] = useState([]);
  const [products, setProducts] = useState(seedProducts);
  const [employees, setEmployees] = useState([]);

  const today = todayStr();

  const dash = useMemo(() => {
    const todaysSales = invoices.filter((i) => i.date === today).reduce((s, i) => s + Number(i.amount), 0);
    const cashReceived = payments.filter((p) => p.date === today).reduce((s, p) => s + Number(p.amount), 0)
      + invoices.filter((i) => i.date === today).reduce((s, i) => s + Number(i.paid || 0), 0);
    const outstanding = invoices.reduce((s, i) => s + Math.max(0, Number(i.amount) - Number(i.paid || 0)), 0);
    const todaysExpenses = expenses.filter((e) => e.date === today).reduce((s, e) => s + Number(e.amount), 0);
    return { todaysSales, cashReceived, outstanding, todaysExpenses };
  }, [invoices, payments, expenses, today]);

  const recentInvoices = [...invoices].slice(-6).reverse();

  const addRecord = (setter) => (values) => setter((list) => [...list, { id: uid(), date: today, ...values }]);

  const addInvoice = (values) => {
    const amount = Number(values.amount || 0);
    const paid = Number(values.paid || 0);
    setInvoices((list) => [
      ...list,
      { id: "INV-" + String(list.length + 1).padStart(4, "0"), date: today, ...values, amount, paid },
    ]);
  };

  // ---------- pages ----------
  function Dashboard() {
    const cards = [
      { label: "Today's Sales", value: dash.todaysSales, color: "#16324F" },
      { label: "Cash Received", value: dash.cashReceived, color: "#1F7A46" },
      { label: "Outstanding", value: dash.outstanding, color: "#B33232" },
      { label: "Today's Expenses", value: dash.todaysExpenses, color: "#9A6B10" },
    ];
    return (
      <>
        <SectionHeader subtitle="Overview" title="Dashboard" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 22 }}>
          {cards.map((c) => (
            <Card key={c.label}>
              <div style={{ fontSize: 12, color: "#8A8578", fontWeight: 600, marginBottom: 8 }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: c.color, fontVariantNumeric: "tabular-nums" }}>
                {money(c.value)}
              </div>
            </Card>
          ))}
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#16324F", marginBottom: 10 }}>Recent invoices</div>
        <DataTable
          columns={[
            { key: "id", label: "Invoice" },
            { key: "customer", label: "Customer" },
            { key: "amount", label: "Amount" },
            { key: "status", label: "Status" },
          ]}
          moneyCols={["amount"]}
          statusCol="status"
          rows={recentInvoices.map((i) => ({ ...i, status: statusFor(i.amount, i.paid) }))}
        />
      </>
    );
  }

  function ListPage({ title, subtitle, columns, rows, moneyCols, statusCol, fields, onAdd, addLabel }) {
    return (
      <>
        <SectionHeader title={title} subtitle={subtitle} onAdd={() => setModal({ title: addLabel, fields, onAdd })} addLabel={addLabel} />
        <DataTable columns={columns} rows={rows} moneyCols={moneyCols} statusCol={statusCol} />
      </>
    );
  }

  function page_invoices() {
    return (
      <ListPage
        title="Invoices" subtitle="Transactions"
        columns={[{ key: "id", label: "Invoice" }, { key: "customer", label: "Customer" }, { key: "amount", label: "Amount" }, { key: "paid", label: "Paid" }, { key: "status", label: "Status" }]}
        moneyCols={["amount", "paid"]} statusCol="status"
        rows={invoices.map((i) => ({ ...i, status: statusFor(i.amount, i.paid) }))}
        addLabel="New invoice"
        fields={[
          { key: "customer", label: "Customer name" },
          { key: "amount", label: "Invoice amount (PKR)", type: "number" },
          { key: "paid", label: "Amount paid now (PKR)", type: "number", required: false },
        ]}
        onAdd={addInvoice}
      />
    );
  }

  function page_payments() {
    return (
      <ListPage
        title="Payments" subtitle="Transactions"
        columns={[{ key: "id", label: "ID" }, { key: "customer", label: "Customer" }, { key: "invoiceRef", label: "Against invoice" }, { key: "amount", label: "Amount" }, { key: "date", label: "Date" }]}
        moneyCols={["amount"]} rows={payments} addLabel="Record payment"
        fields={[
          { key: "customer", label: "Customer name" },
          { key: "invoiceRef", label: "Invoice # (optional)", required: false },
          { key: "amount", label: "Amount received (PKR)", type: "number" },
        ]}
        onAdd={addRecord(setPayments)}
      />
    );
  }

  function page_returns() {
    return (
      <ListPage
        title="Returns" subtitle="Transactions"
        columns={[{ key: "id", label: "ID" }, { key: "invoiceRef", label: "Invoice #" }, { key: "customer", label: "Customer" }, { key: "amount", label: "Amount" }, { key: "reason", label: "Reason" }]}
        moneyCols={["amount"]} rows={returns} addLabel="Record return"
        fields={[
          { key: "invoiceRef", label: "Invoice #" },
          { key: "customer", label: "Customer name" },
          { key: "amount", label: "Return amount (PKR)", type: "number" },
          { key: "reason", label: "Reason", required: false },
        ]}
        onAdd={addRecord(setReturns)}
      />
    );
  }

  function page_expenses() {
    return (
      <ListPage
        title="Expenses" subtitle="Transactions"
        columns={[{ key: "id", label: "ID" }, { key: "category", label: "Category" }, { key: "description", label: "Description" }, { key: "amount", label: "Amount" }, { key: "date", label: "Date" }]}
        moneyCols={["amount"]} rows={expenses} addLabel="Add expense"
        fields={[
          { key: "category", label: "Category (fuel, rent, wages...)" },
          { key: "description", label: "Description", required: false },
          { key: "amount", label: "Amount (PKR)", type: "number" },
        ]}
        onAdd={addRecord(setExpenses)}
      />
    );
  }

  function page_quotations() {
    return (
      <ListPage
        title="Quotations" subtitle="Transactions"
        columns={[{ key: "id", label: "ID" }, { key: "customer", label: "Customer" }, { key: "amount", label: "Amount" }, { key: "status", label: "Status" }]}
        moneyCols={["amount"]} statusCol="status"
        rows={quotations.map((q) => ({ ...q, status: q.status || "pending" }))}
        addLabel="New quotation"
        fields={[{ key: "customer", label: "Customer name" }, { key: "amount", label: "Quoted amount (PKR)", type: "number" }]}
        onAdd={addRecord(setQuotations)}
      />
    );
  }

  function page_stockInward() {
    return (
      <ListPage
        title="Stock Inward" subtitle="Inventory"
        columns={[{ key: "id", label: "ID" }, { key: "product", label: "Product" }, { key: "qty", label: "Qty" }, { key: "supplier", label: "Supplier" }, { key: "date", label: "Date" }]}
        rows={stockInward} addLabel="Record stock inward"
        fields={[
          { key: "product", label: "Product name" },
          { key: "qty", label: "Quantity", type: "number" },
          { key: "supplier", label: "Supplier", required: false },
        ]}
        onAdd={(v) => {
          addRecord(setStockInward)(v);
          setProducts((list) =>
            list.map((p) => (p.name.toLowerCase() === v.product.toLowerCase() ? { ...p, stock: Number(p.stock) + Number(v.qty) } : p))
          );
        }}
      />
    );
  }

  function page_stockStatus() {
    return (
      <ListPage
        title="Stock Status" subtitle="Inventory"
        columns={[{ key: "sku", label: "SKU" }, { key: "name", label: "Product" }, { key: "price", label: "Unit price" }, { key: "stock", label: "In stock" }]}
        moneyCols={["price"]} rows={products}
      />
    );
  }

  function page_customers() {
    return (
      <ListPage
        title="Customers" subtitle="Masters"
        columns={[{ key: "name", label: "Name" }, { key: "phone", label: "Phone" }, { key: "address", label: "Address" }]}
        rows={customers} addLabel="Add customer"
        fields={[{ key: "name", label: "Customer name" }, { key: "phone", label: "Phone", required: false }, { key: "address", label: "Address", required: false }]}
        onAdd={addRecord(setCustomers)}
      />
    );
  }

  function page_suppliers() {
    return (
      <ListPage
        title="Suppliers" subtitle="Masters"
        columns={[{ key: "name", label: "Name" }, { key: "phone", label: "Phone" }, { key: "address", label: "Address" }]}
        rows={suppliers} addLabel="Add supplier"
        fields={[{ key: "name", label: "Supplier name" }, { key: "phone", label: "Phone", required: false }, { key: "address", label: "Address", required: false }]}
        onAdd={addRecord(setSuppliers)}
      />
    );
  }

  function page_partners() {
    return (
      <ListPage
        title="Partners" subtitle="Masters"
        columns={[{ key: "name", label: "Name" }, { key: "share", label: "Share %" }]}
        rows={partners} addLabel="Add partner"
        fields={[{ key: "name", label: "Partner name" }, { key: "share", label: "Profit share %", type: "number", required: false }]}
        onAdd={addRecord(setPartners)}
      />
    );
  }

  function page_products() {
    return (
      <ListPage
        title="Products" subtitle="Masters"
        columns={[{ key: "sku", label: "SKU" }, { key: "name", label: "Name" }, { key: "price", label: "Price" }, { key: "stock", label: "Stock" }]}
        moneyCols={["price"]} rows={products} addLabel="Add product"
        fields={[
          { key: "sku", label: "SKU" },
          { key: "name", label: "Product name" },
          { key: "price", label: "Unit price (PKR)", type: "number" },
          { key: "stock", label: "Opening stock", type: "number", required: false },
        ]}
        onAdd={(v) => addRecord(setProducts)({ ...v, price: Number(v.price), stock: Number(v.stock || 0) })}
      />
    );
  }

  function page_employees() {
    return (
      <ListPage
        title="Employees" subtitle="HRM"
        columns={[{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "salary", label: "Salary" }, { key: "phone", label: "Phone" }]}
        moneyCols={["salary"]} rows={employees} addLabel="Add employee"
        fields={[
          { key: "name", label: "Employee name" },
          { key: "role", label: "Role / designation" },
          { key: "salary", label: "Monthly salary (PKR)", type: "number" },
          { key: "phone", label: "Phone", required: false },
        ]}
        onAdd={addRecord(setEmployees)}
      />
    );
  }

  const pages = {
    dashboard: Dashboard,
    invoices: page_invoices,
    payments: page_payments,
    returns: page_returns,
    expenses: page_expenses,
    quotations: page_quotations,
    stockInward: page_stockInward,
    stockStatus: page_stockStatus,
    customers: page_customers,
    suppliers: page_suppliers,
    partners: page_partners,
    products: page_products,
    employees: page_employees,
  };
  const PageComponent = pages[page];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F6F4EF", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width: 232, background: "#16324F", color: "#fff", padding: "20px 0", flexShrink: 0 }}>
        <div style={{ padding: "0 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.12)", marginBottom: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: 0.3 }}>Ledger</div>
          <div style={{ fontSize: 11.5, color: "#9FB3C8" }}>Business Manager</div>
        </div>
        {NAV.map((group) => (
          <div key={group.group} style={{ marginBottom: 16 }}>
            <div style={{ padding: "0 20px 6px", fontSize: 10.5, letterSpacing: 1.4, color: "#B8862E", fontWeight: 700, textTransform: "uppercase" }}>
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = page === item.key;
              return (
                <div
                  key={item.key}
                  onClick={() => setPage(item.key)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "8px 20px",
                    cursor: "pointer", fontSize: 13.5, fontWeight: active ? 600 : 400,
                    background: active ? "rgba(255,255,255,0.09)" : "transparent",
                    borderLeft: active ? "3px solid #B8862E" : "3px solid transparent",
                    color: active ? "#fff" : "#C7D3DE",
                  }}
                >
                  <Icon size={16} />
                  {item.label}
                  {active && <ChevronRight size={14} style={{ marginLeft: "auto" }} />}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "28px 34px", overflowY: "auto" }}>
        <PageComponent />
      </div>

      {modal && (
        <Modal title={modal.title} onClose={() => setModal(null)}>
          <AddForm fields={modal.fields} onSubmit={modal.onAdd} onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}
