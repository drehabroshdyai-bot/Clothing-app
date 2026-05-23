import { useState, useEffect } from "react";

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);
const today = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => { try { return new Date(d).toLocaleDateString("ar-EG"); } catch { return d; } };
const fmtNum = (n) => Number(n || 0).toLocaleString("ar-EG", { minimumFractionDigits: 2 });

const DEFAULT_LOOKUPS = {
  types:  ["قميص", "بنطلون", "فستان", "جاكيت", "تيشيرت", "بلوزة", "جيبة", "بدلة", "شورت", "معطف"],
  colors: ["أبيض", "أسود", "أزرق", "أحمر", "أخضر", "رمادي", "بني", "بيج", "وردي", "أصفر", "بنفسجي", "برتقالي"],
  sizes:  ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "36", "38", "40", "42", "44", "46", "48"],
};

const initData = () => {
  try {
    const saved = localStorage.getItem("clothingApp_v2");
    if (saved) return JSON.parse(saved);
  } catch {}
  return {
    products: [], customers: [], invoices: [],
    returns: [], purchases: [], deprecations: [],
    lookups: DEFAULT_LOOKUPS,
    settings: { shopName: "متجر الملابس", currency: "ج.م" },
  };
};

export default function App() {
  const [data, setData] = useState(initData);
  const [page, setPage] = useState("home");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try { localStorage.setItem("clothingApp_v2", JSON.stringify(data)); } catch {}
  }, [data]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const update = (key, val) => setData((d) => ({ ...d, [key]: val }));

  const nav = [
    { id: "home", icon: "🏠", label: "الرئيسية" },
    { id: "products", icon: "👕", label: "الأصناف" },
    { id: "customers", icon: "👥", label: "العملاء" },
    { id: "sales", icon: "🧾", label: "المبيعات" },
    { id: "returns", icon: "↩️", label: "المرتجعات" },
    { id: "purchases", icon: "📦", label: "المشتريات" },
    { id: "deprecations", icon: "📉", label: "الإهلاك" },
    { id: "reports", icon: "📊", label: "التقارير" },
    { id: "settings", icon: "⚙️", label: "الإعدادات" },
  ];

  const pages = {
    home: <HomePage data={data} setPage={setPage} />,
    products: <ProductsPage data={data} update={update} showToast={showToast} />,
    customers: <CustomersPage data={data} update={update} showToast={showToast} />,
    sales: <SalesPage data={data} update={update} showToast={showToast} />,
    returns: <ReturnsPage data={data} update={update} showToast={showToast} />,
    purchases: <PurchasesPage data={data} update={update} showToast={showToast} />,
    deprecations: <DeprecationsPage data={data} update={update} showToast={showToast} />,
    reports: <ReportsPage data={data} />,
    settings: <SettingsPage data={data} update={update} showToast={showToast} />,
  };

  return (
    <div style={S.app}>
      <style>{CSS}</style>
      <div style={S.header}>
        <span style={S.headerTitle}>{data.settings.shopName}</span>
        <span style={{ fontSize: 22 }}>👗</span>
      </div>
      <div style={S.content}>{pages[page]}</div>
      <div style={S.bottomNav}>
        {nav.map((n) => (
          <button key={n.id} onClick={() => setPage(n.id)}
            style={{ ...S.navBtn, ...(page === n.id ? S.navBtnActive : {}) }}>
            <span style={{ fontSize: 18 }}>{n.icon}</span>
            <span style={S.navLabel}>{n.label}</span>
          </button>
        ))}
      </div>
      {toast && (
        <div style={{ ...S.toast, background: toast.type === "error" ? "#e74c3c" : "#27ae60" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ── HOME ──────────────────────────────────────────────────────────────────────
function HomePage({ data, setPage }) {
  const activeSales    = data.invoices.filter(i => i.status !== "cancelled");
  const totalSales     = activeSales.reduce((s, i) => s + (i.total || 0), 0);
  const totalReturns   = data.returns.reduce((s, r) => s + (r.total || 0), 0);
  const totalPurchases = data.purchases.reduce((s, p) => s + (p.total || 0), 0);
  const totalDeprecations = data.deprecations.reduce((s, d) => s + (d.costTotal || 0), 0);
  const profit = totalSales - totalReturns - totalPurchases - totalDeprecations;

  const cards = [
    { label: "إجمالي المبيعات",  val: totalSales,        icon: "💰", color: "#27ae60", page: "sales",        money: true },
    { label: "إجمالي المرتجعات", val: totalReturns,       icon: "↩️", color: "#e67e22", page: "returns",      money: true },
    { label: "إجمالي المشتريات", val: totalPurchases,     icon: "📦", color: "#2980b9", page: "purchases",    money: true },
    { label: "الإهلاك",          val: totalDeprecations,  icon: "📉", color: "#8e44ad", page: "deprecations", money: true },
    { label: "صافي الأرباح",     val: profit,             icon: "📈", color: profit >= 0 ? "#27ae60" : "#e74c3c", page: "reports", money: true },
    { label: "عدد الأصناف",      val: data.products.length,  icon: "👕", color: "#16a085", page: "products" },
    { label: "عدد العملاء",      val: data.customers.length, icon: "👥", color: "#c0392b", page: "customers" },
    { label: "عدد الفواتير",     val: data.invoices.length,  icon: "🧾", color: "#d35400", page: "sales" },
  ];

  return (
    <div style={{ padding: "8px 0 80px" }}>
      <h2 style={S.pageTitle}>لوحة التحكم</h2>
      <div style={S.cardGrid}>
        {cards.map((c) => (
          <div key={c.label} style={{ ...S.statCard, borderTop: `4px solid ${c.color}` }} onClick={() => setPage(c.page)}>
            <div style={{ fontSize: 26 }}>{c.icon}</div>
            <div style={{ color: c.color, fontWeight: 700, fontSize: 16 }}>
              {c.money ? `${fmtNum(c.val)} ج.م` : c.val}
            </div>
            <div style={S.cardLabel}>{c.label}</div>
          </div>
        ))}
      </div>
      {data.invoices.length > 0 && (
        <div style={{ margin: "12px 12px 0" }}>
          <h3 style={S.sectionTitle}>آخر الفواتير</h3>
          {[...data.invoices].reverse().slice(0, 5).map((inv) => {
            const cust = data.customers.find(c => c.id === inv.customerId);
            return (
              <div key={inv.id} style={S.listRow}>
                <div>
                  <div style={S.rowTitle}>فاتورة #{inv.serial}</div>
                  <div style={S.rowSub}>{cust?.name || "نقدي"} · {fmtDate(inv.date)}</div>
                </div>
                <div style={{ color: "#27ae60", fontWeight: 700 }}>{fmtNum(inv.total)} ج.م</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
function ProductsPage({ data, update, showToast }) {
  const empty = { code: "", description: "", typeId: "", colorId: "", sizeId: "", salePrice: "", costPrice: "", stock: "" };
  const [form, setForm]       = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch]   = useState("");
  const [filterType,  setFilterType]  = useState("");
  const [filterColor, setFilterColor] = useState("");
  const [filterSize,  setFilterSize]  = useState("");

  const lookups = data.lookups || DEFAULT_LOOKUPS;

  const filtered = data.products.filter(p => {
    const matchText  = !search      || p.code?.toLowerCase().includes(search.toLowerCase()) || p.description?.includes(search);
    const matchType  = !filterType  || p.typeId  === filterType;
    const matchColor = !filterColor || p.colorId === filterColor;
    const matchSize  = !filterSize  || p.sizeId  === filterSize;
    return matchText && matchType && matchColor && matchSize;
  });

  const save = () => {
    if (!form.code || !form.description) return showToast("الكود والوصف مطلوبان", "error");
    if (editing) {
      update("products", data.products.map(p => p.id === editing ? { ...form, id: editing } : p));
      showToast("تم تعديل الصنف ✅");
    } else {
      if (data.products.find(p => p.code === form.code)) return showToast("الكود موجود مسبقاً", "error");
      update("products", [...data.products, { ...form, id: generateId(), serial: data.products.length + 1 }]);
      showToast("تم إضافة الصنف ✅");
    }
    setForm(empty); setEditing(null); setShowForm(false);
  };

  const del = (id) => {
    if (!window.confirm("حذف الصنف؟")) return;
    update("products", data.products.filter(p => p.id !== id));
    showToast("تم الحذف");
  };

  const edit = (p) => { setForm(p); setEditing(p.id); setShowForm(true); };

  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "—";

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>الأصناف ({filtered.length})</h2>
        <button style={S.addBtn} onClick={() => { setForm(empty); setEditing(null); setShowForm(true); }}>+ إضافة</button>
      </div>

      {/* Search + Filters */}
      <input style={S.search} placeholder="🔍 بحث بالكود أو الوصف..." value={search} onChange={e => setSearch(e.target.value)} />
      <div style={{ display: "flex", gap: 6, padding: "0 12px 8px", overflowX: "auto" }}>
        <select style={S.filterSelect} value={filterType} onChange={e => setFilterType(e.target.value)}>
          <option value="">كل الأنواع</option>
          {(lookups.types || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select style={S.filterSelect} value={filterColor} onChange={e => setFilterColor(e.target.value)}>
          <option value="">كل الألوان</option>
          {(lookups.colors || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select style={S.filterSelect} value={filterSize} onChange={e => setFilterSize(e.target.value)}>
          <option value="">كل المقاسات</option>
          {(lookups.sizes || []).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Form */}
      {showForm && (
        <div style={S.formCard}>
          <h3 style={S.formTitle}>{editing ? "تعديل صنف" : "إضافة صنف جديد"}</h3>
          <div style={S.field}>
            <label style={S.label}>الكود *</label>
            <input style={S.input} placeholder="مثال: SH-001" value={form.code || ""} onChange={e => setForm({ ...form, code: e.target.value })} />
          </div>
          <div style={S.field}>
            <label style={S.label}>الوصف *</label>
            <input style={S.input} placeholder="مثال: قميص قطن رجالي" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={S.field}>
              <label style={S.label}>النوع</label>
              <select style={S.input} value={form.typeId || ""} onChange={e => setForm({ ...form, typeId: e.target.value })}>
                <option value="">-- اختر --</option>
                {(lookups.types || []).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div style={S.field}>
              <label style={S.label}>اللون</label>
              <select style={S.input} value={form.colorId || ""} onChange={e => setForm({ ...form, colorId: e.target.value })}>
                <option value="">-- اختر --</option>
                {(lookups.colors || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div style={S.field}>
              <label style={S.label}>المقاس</label>
              <select style={S.input} value={form.sizeId || ""} onChange={e => setForm({ ...form, sizeId: e.target.value })}>
                <option value="">-- اختر --</option>
                {(lookups.sizes || []).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div style={S.field}>
              <label style={S.label}>الكمية الأولية</label>
              <input style={S.input} type="number" placeholder="0" value={form.stock || ""} onChange={e => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div style={S.field}>
              <label style={S.label}>سعر التكلفة</label>
              <input style={S.input} type="number" placeholder="0.00" value={form.costPrice || ""} onChange={e => setForm({ ...form, costPrice: e.target.value })} />
            </div>
            <div style={S.field}>
              <label style={S.label}>سعر البيع</label>
              <input style={S.input} type="number" placeholder="0.00" value={form.salePrice || ""} onChange={e => setForm({ ...form, salePrice: e.target.value })} />
            </div>
          </div>
          <div style={S.formBtns}>
            <button style={S.saveBtn} onClick={save}>💾 حفظ</button>
            <button style={S.cancelBtn} onClick={() => { setShowForm(false); setEditing(null); setForm(empty); }}>إلغاء</button>
          </div>
        </div>
      )}

      <div style={{ marginTop: 4 }}>
        {filtered.length === 0 && <div style={S.empty}>لا توجد أصناف</div>}
        {filtered.map(p => (
          <div key={p.id} style={S.listRow}>
            <div style={{ flex: 1 }}>
              <div style={S.rowTitle}><span style={S.badge}>{p.code}</span> {p.description}</div>
              <div style={S.rowSub}>
                {getLookupName(lookups.types, p.typeId)} · {getLookupName(lookups.colors, p.colorId)} · مقاس {getLookupName(lookups.sizes, p.sizeId)}
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                <span style={{ ...S.chip, background: "#e8f5e9", color: "#2e7d32" }}>بيع: {fmtNum(p.salePrice)} ج.م</span>
                <span style={{ ...S.chip, background: "#fff3e0", color: "#e65100" }}>تكلفة: {fmtNum(p.costPrice)} ج.م</span>
                <span style={{ ...S.chip, background: "#e3f2fd", color: "#1565c0" }}>مخزون: {p.stock || 0}</span>
              </div>
            </div>
            <div style={S.rowActions}>
              <button style={S.editBtn} onClick={() => edit(p)}>✏️</button>
              <button style={S.delBtn}  onClick={() => del(p.id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CUSTOMERS ─────────────────────────────────────────────────────────────────
function CustomersPage({ data, update, showToast }) {
  const empty = { name: "", phone: "", address: "", balance: "0" };
  const [form, setForm]       = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch]   = useState("");

  const filtered = data.customers.filter(c => c.name?.includes(search) || c.phone?.includes(search));

  const save = () => {
    if (!form.name) return showToast("اسم العميل مطلوب", "error");
    if (editing) {
      update("customers", data.customers.map(c => c.id === editing ? { ...form, id: editing } : c));
      showToast("تم تعديل العميل ✅");
    } else {
      update("customers", [...data.customers, { ...form, id: generateId(), serial: data.customers.length + 1 }]);
      showToast("تم إضافة العميل ✅");
    }
    setForm(empty); setEditing(null); setShowForm(false);
  };

  const del = (id) => {
    if (!window.confirm("حذف العميل؟")) return;
    update("customers", data.customers.filter(c => c.id !== id));
    showToast("تم الحذف");
  };

  const getBalance = (custId) => {
    const cust = data.customers.find(c => c.id === custId);
    const sales   = data.invoices.filter(i => i.customerId === custId && i.status !== "cancelled").reduce((s, i) => s + (i.remaining || 0), 0);
    const returns = data.returns.filter(r => r.customerId === custId).reduce((s, r) => s + (r.total || 0), 0);
    return (Number(cust?.balance || 0) + sales - returns);
  };

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>العملاء ({filtered.length})</h2>
        <button style={S.addBtn} onClick={() => { setForm(empty); setEditing(null); setShowForm(true); }}>+ إضافة</button>
      </div>
      <input style={S.search} placeholder="🔍 بحث بالاسم أو الهاتف..." value={search} onChange={e => setSearch(e.target.value)} />

      {showForm && (
        <div style={S.formCard}>
          <h3 style={S.formTitle}>{editing ? "تعديل عميل" : "إضافة عميل جديد"}</h3>
          {[
            { key: "name",    label: "اسم العميل *",        ph: "الاسم الكامل" },
            { key: "phone",   label: "رقم الهاتف",          ph: "01xxxxxxxxx", type: "tel" },
            { key: "address", label: "العنوان",              ph: "المدينة / الشارع" },
            { key: "balance", label: "رصيد مدين أولي",      ph: "0.00", type: "number" },
          ].map(f => (
            <div key={f.key} style={S.field}>
              <label style={S.label}>{f.label}</label>
              <input style={S.input} type={f.type || "text"} placeholder={f.ph}
                value={form[f.key] || ""} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
            </div>
          ))}
          <div style={S.formBtns}>
            <button style={S.saveBtn} onClick={save}>💾 حفظ</button>
            <button style={S.cancelBtn} onClick={() => { setShowForm(false); setEditing(null); setForm(empty); }}>إلغاء</button>
          </div>
        </div>
      )}

      {filtered.length === 0 && <div style={S.empty}>لا يوجد عملاء</div>}
      {filtered.map(c => {
        const bal = getBalance(c.id);
        return (
          <div key={c.id} style={S.listRow}>
            <div style={{ flex: 1 }}>
              <div style={S.rowTitle}>👤 {c.name}</div>
              <div style={S.rowSub}>{c.phone && `📞 ${c.phone}`}{c.address && ` · 📍 ${c.address}`}</div>
              <span style={{ ...S.chip, marginTop: 4, background: bal > 0 ? "#fce4ec" : "#e8f5e9", color: bal > 0 ? "#c62828" : "#2e7d32" }}>
                رصيد مدين: {fmtNum(bal)} ج.م
              </span>
            </div>
            <div style={S.rowActions}>
              <button style={S.editBtn} onClick={() => { setForm(c); setEditing(c.id); setShowForm(true); }}>✏️</button>
              <button style={S.delBtn}  onClick={() => del(c.id)}>🗑️</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── SALES ─────────────────────────────────────────────────────────────────────
function SalesPage({ data, update, showToast }) {
  const [view, setView]     = useState("list");
  const [current, setCurrent] = useState(null);
  const [items, setItems]   = useState([]);
  const [custId, setCustId] = useState("");
  const [invDate, setInvDate] = useState(today());
  const [notes, setNotes]   = useState("");
  const [search, setSearch] = useState("");
  const [prodSearch, setProdSearch] = useState("");
  const [discount, setDiscount] = useState("0");
  const [paid, setPaid]     = useState("0");

  const lookups = data.lookups || DEFAULT_LOOKUPS;
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "";

  const filteredInvoices = [...data.invoices].reverse().filter(inv => {
    const c = data.customers.find(x => x.id === inv.customerId);
    return inv.serial?.toString().includes(search) || c?.name?.includes(search);
  });

  const prodFiltered = prodSearch.length > 0
    ? data.products.filter(p =>
        p.code?.toLowerCase().includes(prodSearch.toLowerCase()) ||
        p.description?.includes(prodSearch))
    : [];

  const addItem = (prod) => {
    const existing = items.find(i => i.productId === prod.id);
    if (existing) {
      setItems(items.map(i => i.productId === prod.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setItems([...items, {
        productId: prod.id, code: prod.code, description: prod.description,
        typeId: prod.typeId, colorId: prod.colorId, sizeId: prod.sizeId,
        qty: 1, price: Number(prod.salePrice || 0), costPrice: Number(prod.costPrice || 0),
      }]);
    }
    setProdSearch("");
  };

  const subtotal    = items.reduce((s, i) => s + i.qty * i.price, 0);
  const discountAmt = Number(discount) || 0;
  const total       = subtotal - discountAmt;
  const remaining   = total - (Number(paid) || 0);

  const saveInvoice = () => {
    if (items.length === 0) return showToast("أضف صنفاً على الأقل", "error");
    const serial = (data.invoices.length + 1).toString().padStart(4, "0");
    const inv = { id: generateId(), serial, date: invDate, customerId: custId, items, subtotal, discount: discountAmt, total, paid: Number(paid) || 0, remaining, notes, status: "active" };
    update("invoices",  [...data.invoices, inv]);
    update("products",  data.products.map(p => { const it = items.find(i => i.productId === p.id); return it ? { ...p, stock: (Number(p.stock) || 0) - it.qty } : p; }));
    if (custId && remaining > 0) update("customers", data.customers.map(c => c.id === custId ? { ...c, balance: (Number(c.balance) || 0) + remaining } : c));
    showToast("تم حفظ الفاتورة ✅");
    setItems([]); setCustId(""); setNotes(""); setDiscount("0"); setPaid("0"); setInvDate(today());
    setView("list");
  };

  if (view === "detail" && current) {
    const inv  = data.invoices.find(i => i.id === current);
    const cust = data.customers.find(c => c.id === inv?.customerId);
    return (
      <InvoiceDetail inv={inv} cust={cust} settings={data.settings} lookups={lookups}
        onBack={() => { setView("list"); setCurrent(null); }}
        onCancel={() => {
          update("invoices", data.invoices.map(i => i.id === current ? { ...i, status: "cancelled" } : i));
          showToast("تم إلغاء الفاتورة");
          setView("list"); setCurrent(null);
        }} />
    );
  }

  if (view === "new") return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>فاتورة جديدة</h2>
        <button style={S.cancelBtn} onClick={() => { setView("list"); setItems([]); }}>← رجوع</button>
      </div>
      <div style={S.formCard}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={S.field}>
            <label style={S.label}>العميل</label>
            <select style={S.input} value={custId} onChange={e => setCustId(e.target.value)}>
              <option value="">نقدي</option>
              {data.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={S.field}>
            <label style={S.label}>التاريخ</label>
            <input style={S.input} type="date" value={invDate} onChange={e => setInvDate(e.target.value)} />
          </div>
        </div>
        <label style={S.label}>🔍 بحث عن صنف</label>
        <input style={S.input} placeholder="الكود أو الوصف..." value={prodSearch} onChange={e => setProdSearch(e.target.value)} />
        {prodFiltered.length > 0 && (
          <div style={S.dropdown}>
            {prodFiltered.map(p => (
              <div key={p.id} style={S.dropdownItem} onClick={() => addItem(p)}>
                <span><b>{p.code}</b> — {p.description}</span>
                <span style={{ fontSize: 12, color: "#666" }}>
                  {getLookupName(lookups.colors, p.colorId)} / {getLookupName(lookups.sizes, p.sizeId)} · {fmtNum(p.salePrice)} ج.م
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div style={{ ...S.formCard, marginTop: 8 }}>
          <h3 style={S.formTitle}>الأصناف ({items.length})</h3>
          {items.map((item, idx) => (
            <div key={idx} style={{ borderBottom: "1px solid #f0f0f0", paddingBottom: 10, marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.code} — {item.description}</div>
                  <div style={{ fontSize: 11, color: "#999" }}>
                    {getLookupName(lookups.colors, item.colorId)} / {getLookupName(lookups.sizes, item.sizeId)}
                  </div>
                </div>
                <button style={S.delBtn} onClick={() => setItems(items.filter((_, i) => i !== idx))}>🗑️</button>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 6, alignItems: "center" }}>
                <div style={S.field}>
                  <label style={{ ...S.label, fontSize: 11 }}>الكمية</label>
                  <input style={{ ...S.input, width: 64, padding: "5px 8px" }} type="number" min="1"
                    value={item.qty} onChange={e => setItems(items.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it))} />
                </div>
                <div style={S.field}>
                  <label style={{ ...S.label, fontSize: 11 }}>السعر</label>
                  <input style={{ ...S.input, width: 84, padding: "5px 8px" }} type="number"
                    value={item.price} onChange={e => setItems(items.map((it, i) => i === idx ? { ...it, price: Number(e.target.value) } : it))} />
                </div>
                <div style={{ fontWeight: 700, color: "#27ae60", paddingTop: 14, fontSize: 13 }}>
                  {fmtNum(item.qty * item.price)} ج.م
                </div>
              </div>
            </div>
          ))}

          <div style={{ background: "#f9fafb", borderRadius: 10, padding: 10 }}>
            <div style={S.totalRow}><span>الإجمالي:</span><span>{fmtNum(subtotal)} ج.م</span></div>
            <div style={S.field}>
              <label style={S.label}>خصم</label>
              <input style={S.input} type="number" value={discount} onChange={e => setDiscount(e.target.value)} />
            </div>
            <div style={{ ...S.totalRow, fontWeight: 700, color: "#1a237e" }}>
              <span>الصافي:</span><span>{fmtNum(total)} ج.م</span>
            </div>
            <div style={S.field}>
              <label style={S.label}>المبلغ المدفوع</label>
              <input style={S.input} type="number" value={paid} onChange={e => setPaid(e.target.value)} />
            </div>
            <div style={{ ...S.totalRow, color: remaining > 0 ? "#c62828" : "#2e7d32", fontWeight: 700 }}>
              <span>المتبقي:</span><span>{fmtNum(remaining)} ج.م</span>
            </div>
          </div>

          <div style={S.field}>
            <label style={S.label}>ملاحظات</label>
            <input style={S.input} placeholder="ملاحظات اختيارية..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <button style={{ ...S.saveBtn, width: "100%", marginTop: 8 }} onClick={saveInvoice}>✅ حفظ الفاتورة</button>
        </div>
      )}
    </div>
  );

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>المبيعات</h2>
        <button style={S.addBtn} onClick={() => setView("new")}>+ فاتورة</button>
      </div>
      <input style={S.search} placeholder="🔍 بحث برقم فاتورة أو اسم عميل..." value={search} onChange={e => setSearch(e.target.value)} />
      {filteredInvoices.length === 0 && <div style={S.empty}>لا توجد فواتير</div>}
      {filteredInvoices.map(inv => {
        const cust = data.customers.find(c => c.id === inv.customerId);
        return (
          <div key={inv.id} style={{ ...S.listRow, cursor: "pointer", opacity: inv.status === "cancelled" ? 0.5 : 1 }}
            onClick={() => { setCurrent(inv.id); setView("detail"); }}>
            <div style={{ flex: 1 }}>
              <div style={S.rowTitle}>
                فاتورة #{inv.serial}
                {inv.status === "cancelled" && <span style={{ ...S.chip, background: "#fce4ec", color: "#c62828", marginRight: 8 }}>ملغاة</span>}
              </div>
              <div style={S.rowSub}>{cust?.name || "نقدي"} · {fmtDate(inv.date)} · {inv.items?.length} صنف</div>
              <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                <span style={{ ...S.chip, background: "#e8f5e9", color: "#2e7d32" }}>{fmtNum(inv.total)} ج.م</span>
                {inv.remaining > 0 && <span style={{ ...S.chip, background: "#fce4ec", color: "#c62828" }}>متبقي: {fmtNum(inv.remaining)} ج.م</span>}
              </div>
            </div>
            <span style={{ color: "#bbb", fontSize: 22 }}>›</span>
          </div>
        );
      })}
    </div>
  );
}

// ── INVOICE DETAIL ────────────────────────────────────────────────────────────
function InvoiceDetail({ inv, cust, settings, lookups, onBack, onCancel }) {
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "";

  const printPDF = () => {
    const win = window.open("", "_blank");
    win.document.write(`<html dir="rtl"><head><meta charset="UTF-8"><style>
      body{font-family:Arial,sans-serif;direction:rtl;padding:24px;color:#333;font-size:14px}
      h2{text-align:center;color:#1a237e;margin-bottom:4px}
      .sub{text-align:center;color:#666;margin-bottom:16px;font-size:13px}
      .info{display:flex;justify-content:space-between;background:#f5f5f5;padding:10px 14px;border-radius:8px;margin-bottom:14px}
      table{width:100%;border-collapse:collapse;margin:12px 0}
      th{background:#1a237e;color:#fff;padding:9px 8px;text-align:right;font-size:13px}
      td{padding:8px;border-bottom:1px solid #eee;font-size:13px}
      .totals{margin-top:10px;text-align:left}
      .totals div{padding:4px 0;font-size:14px}
      .grand{font-size:18px;font-weight:bold;color:#1a237e}
      .remaining{color:${inv.remaining > 0 ? "#c62828" : "#2e7d32"};font-weight:bold}
      @media print{button{display:none}}
    </style></head><body>
    <h2>🏪 ${settings.shopName}</h2>
    <div class="sub">فاتورة مبيعات</div>
    <div class="info">
      <div><b>رقم الفاتورة:</b> #${inv.serial}</div>
      <div><b>التاريخ:</b> ${fmtDate(inv.date)}</div>
    </div>
    ${cust ? `<div style="margin-bottom:12px"><b>العميل:</b> ${cust.name} &nbsp;|&nbsp; <b>هاتف:</b> ${cust.phone || "—"} &nbsp;|&nbsp; <b>عنوان:</b> ${cust.address || "—"}</div>` : ""}
    <table>
      <thead><tr><th>#</th><th>الكود</th><th>الصنف</th><th>النوع</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead>
      <tbody>
      ${inv.items.map((it, i) => `<tr>
        <td>${i + 1}</td><td>${it.code}</td><td>${it.description}</td>
        <td>${getLookupName(lookups.types, it.typeId)}</td>
        <td>${getLookupName(lookups.colors, it.colorId)}</td>
        <td>${getLookupName(lookups.sizes, it.sizeId)}</td>
        <td>${it.qty}</td><td>${fmtNum(it.price)}</td><td>${fmtNum(it.qty * it.price)}</td>
      </tr>`).join("")}
      </tbody>
    </table>
    <div class="totals">
      <div>الإجمالي: ${fmtNum(inv.subtotal)} ج.م</div>
      ${inv.discount > 0 ? `<div>الخصم: - ${fmtNum(inv.discount)} ج.م</div>` : ""}
      <div class="grand">الصافي: ${fmtNum(inv.total)} ج.م</div>
      <div>المدفوع: ${fmtNum(inv.paid)} ج.م</div>
      <div class="remaining">المتبقي: ${fmtNum(inv.remaining)} ج.م</div>
    </div>
    ${inv.notes ? `<div style="margin-top:14px;color:#666"><b>ملاحظات:</b> ${inv.notes}</div>` : ""}
    <script>window.print();window.close();</script></body></html>`);
    win.document.close();
  };

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>فاتورة #{inv.serial}</h2>
        <button style={S.cancelBtn} onClick={onBack}>← رجوع</button>
      </div>
      <div style={S.formCard}>
        <div style={S.totalRow}><span>التاريخ:</span><span>{fmtDate(inv.date)}</span></div>
        {cust && <><div style={S.totalRow}><span>العميل:</span><span>{cust.name}</span></div>
        <div style={S.totalRow}><span>الهاتف:</span><span>{cust.phone || "—"}</span></div></>}
        <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "8px 0" }} />
        {inv.items?.map((item, i) => (
          <div key={i} style={{ padding: "6px 0", borderBottom: "1px solid #f5f5f5" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>{item.code} — {item.description}</span>
              <span style={{ fontWeight: 700, color: "#27ae60" }}>{fmtNum(item.qty * item.price)} ج.م</span>
            </div>
            <div style={{ fontSize: 12, color: "#999" }}>
              {getLookupName(lookups.colors, item.colorId)} / {getLookupName(lookups.sizes, item.sizeId)} · {item.qty} × {fmtNum(item.price)}
            </div>
          </div>
        ))}
        <hr style={{ border: "none", borderTop: "2px solid #eee", margin: "8px 0" }} />
        <div style={S.totalRow}><span>الإجمالي:</span><span>{fmtNum(inv.subtotal)} ج.م</span></div>
        {inv.discount > 0 && <div style={S.totalRow}><span>الخصم:</span><span style={{ color: "#c62828" }}>- {fmtNum(inv.discount)} ج.م</span></div>}
        <div style={{ ...S.totalRow, fontWeight: 700, color: "#1a237e" }}><span>الصافي:</span><span>{fmtNum(inv.total)} ج.م</span></div>
        <div style={S.totalRow}><span>المدفوع:</span><span>{fmtNum(inv.paid)} ج.م</span></div>
        <div style={{ ...S.totalRow, color: inv.remaining > 0 ? "#c62828" : "#2e7d32", fontWeight: 700 }}>
          <span>المتبقي:</span><span>{fmtNum(inv.remaining)} ج.م</span>
        </div>
        {inv.notes && <div style={{ marginTop: 8, color: "#666", fontSize: 13 }}>📝 {inv.notes}</div>}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "8px 12px" }}>
        <button style={{ ...S.saveBtn, flex: 1 }} onClick={printPDF}>🖨️ طباعة / PDF</button>
        {inv.status !== "cancelled" && (
          <button style={{ ...S.delBtn, flex: 1, padding: 12, borderRadius: 10, fontSize: 14 }} onClick={onCancel}>❌ إلغاء</button>
        )}
      </div>
    </div>
  );
}

// ── RETURNS ───────────────────────────────────────────────────────────────────
function ReturnsPage({ data, update, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [invId, setInvId]     = useState("");
  const [custId, setCustId]   = useState("");
  const [retDate, setRetDate] = useState(today());
  const [items, setItems]     = useState([]);
  const [notes, setNotes]     = useState("");
  const lookups = data.lookups || DEFAULT_LOOKUPS;
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "";

  const inv   = data.invoices.find(i => i.id === invId);
  const total = items.reduce((s, i) => s + i.retQty * i.price, 0);

  const save = () => {
    if (items.length === 0) return showToast("أضف صنفاً على الأقل", "error");
    const serial = (data.returns.length + 1).toString().padStart(4, "0");
    const ret = { id: generateId(), serial, date: retDate, invoiceId: invId, customerId: custId, items, total, notes };
    update("returns",  [...data.returns, ret]);
    update("products", data.products.map(p => { const it = items.find(i => i.productId === p.id); return it ? { ...p, stock: (Number(p.stock) || 0) + it.retQty } : p; }));
    showToast("تم حفظ المرتجع ✅");
    setShowForm(false); setInvId(""); setCustId(""); setItems([]); setNotes("");
  };

  const printReturn = (ret) => {
    const cust = data.customers.find(c => c.id === ret.customerId);
    const win  = window.open("", "_blank");
    win.document.write(`<html dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Arial;direction:rtl;padding:20px}table{width:100%;border-collapse:collapse}th{background:#c62828;color:#fff;padding:8px;text-align:right}td{padding:8px;border-bottom:1px solid #eee}.total{font-weight:bold;font-size:16px;margin-top:10px}@media print{button{display:none}}</style></head><body>
    <h2 style="text-align:center;color:#c62828">مرتجع مبيعات #${ret.serial}</h2>
    <p><b>التاريخ:</b> ${fmtDate(ret.date)} ${cust ? `&nbsp;|&nbsp; <b>العميل:</b> ${cust.name}` : ""}</p>
    <table><thead><tr><th>الكود</th><th>الصنف</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>
    ${ret.items.map(i => `<tr><td>${i.code}</td><td>${i.description}</td><td>${getLookupName(lookups.colors, i.colorId)}</td><td>${getLookupName(lookups.sizes, i.sizeId)}</td><td>${i.retQty}</td><td>${fmtNum(i.price)}</td><td>${fmtNum(i.retQty * i.price)}</td></tr>`).join("")}
    </tbody></table>
    <div class="total" style="color:#c62828">إجمالي المرتجع: ${fmtNum(ret.total)} ج.م</div>
    ${ret.notes ? `<p>ملاحظات: ${ret.notes}</p>` : ""}
    <script>window.print();window.close();</script></body></html>`);
    win.document.close();
  };

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>المرتجعات</h2>
        <button style={S.addBtn} onClick={() => setShowForm(true)}>+ مرتجع</button>
      </div>

      {showForm && (
        <div style={S.formCard}>
          <h3 style={S.formTitle}>مرتجع جديد</h3>
          <div style={S.field}>
            <label style={S.label}>العميل</label>
            <select style={S.input} value={custId} onChange={e => setCustId(e.target.value)}>
              <option value="">-- اختر عميل --</option>
              {data.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={S.field}>
            <label style={S.label}>الفاتورة الأصلية (اختياري)</label>
            <select style={S.input} value={invId} onChange={e => { setInvId(e.target.value); setItems([]); }}>
              <option value="">-- اختر فاتورة --</option>
              {data.invoices.filter(i => i.status !== "cancelled").map(i => {
                const c = data.customers.find(x => x.id === i.customerId);
                return <option key={i.id} value={i.id}>#{i.serial} — {c?.name || "نقدي"} ({fmtDate(i.date)})</option>;
              })}
            </select>
          </div>
          <div style={S.field}>
            <label style={S.label}>التاريخ</label>
            <input style={S.input} type="date" value={retDate} onChange={e => setRetDate(e.target.value)} />
          </div>
          {inv?.items?.map((item, i) => (
            <div key={i} style={{ ...S.listRow, padding: "6px 0" }}>
              <div style={{ flex: 1, fontSize: 13 }}><b>{item.code}</b> — {item.description} ({getLookupName(lookups.colors, item.colorId)} / {getLookupName(lookups.sizes, item.sizeId)})</div>
              <button style={S.addBtn} onClick={() => { if (!items.find(x => x.productId === item.productId)) setItems([...items, { ...item, retQty: 1 }]); }}>+ إضافة</button>
            </div>
          ))}
          {items.length > 0 && items.map((item, idx) => (
            <div key={idx} style={S.listRow}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{item.code} — {item.description}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <input style={{ ...S.input, width: 70, padding: "4px 8px" }} type="number" min="1"
                    value={item.retQty} onChange={e => setItems(items.map((it, i) => i === idx ? { ...it, retQty: Number(e.target.value) } : it))} />
                  <span style={{ alignSelf: "center", color: "#c62828" }}>{fmtNum(item.retQty * item.price)} ج.م</span>
                </div>
              </div>
              <button style={S.delBtn} onClick={() => setItems(items.filter((_, i) => i !== idx))}>🗑️</button>
            </div>
          ))}
          {items.length > 0 && <div style={{ ...S.totalRow, fontWeight: 700, color: "#c62828" }}><span>الإجمالي:</span><span>{fmtNum(total)} ج.م</span></div>}
          <div style={S.field}>
            <label style={S.label}>سبب الإرجاع</label>
            <input style={S.input} placeholder="سبب الإرجاع..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
          <div style={S.formBtns}>
            <button style={S.saveBtn} onClick={save}>💾 حفظ</button>
            <button style={S.cancelBtn} onClick={() => { setShowForm(false); setItems([]); setInvId(""); }}>إلغاء</button>
          </div>
        </div>
      )}

      {data.returns.length === 0 && <div style={S.empty}>لا توجد مرتجعات</div>}
      {[...data.returns].reverse().map(ret => {
        const cust = data.customers.find(c => c.id === ret.customerId);
        return (
          <div key={ret.id} style={S.listRow}>
            <div style={{ flex: 1 }}>
              <div style={S.rowTitle}>مرتجع #{ret.serial}</div>
              <div style={S.rowSub}>{cust?.name || "—"} · {fmtDate(ret.date)}</div>
              <span style={{ ...S.chip, background: "#fce4ec", color: "#c62828", marginTop: 4 }}>{fmtNum(ret.total)} ج.م</span>
            </div>
            <button style={S.editBtn} onClick={() => printReturn(ret)}>🖨️</button>
          </div>
        );
      })}
    </div>
  );
}

// ── PURCHASES ─────────────────────────────────────────────────────────────────
function PurchasesPage({ data, update, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ supplierName: "", date: today(), notes: "", items: [] });
  const [prodSearch, setProdSearch] = useState("");
  const lookups = data.lookups || DEFAULT_LOOKUPS;
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "";

  const prodFiltered = prodSearch.length > 0
    ? data.products.filter(p => p.code?.toLowerCase().includes(prodSearch.toLowerCase()) || p.description?.includes(prodSearch))
    : [];

  const addItem = (prod) => {
    if (form.items.find(i => i.productId === prod.id)) return;
    setForm({ ...form, items: [...form.items, { productId: prod.id, code: prod.code, description: prod.description, typeId: prod.typeId, colorId: prod.colorId, sizeId: prod.sizeId, qty: 1, costPrice: Number(prod.costPrice || 0) }] });
    setProdSearch("");
  };

  const total = form.items.reduce((s, i) => s + i.qty * i.costPrice, 0);

  const save = () => {
    if (form.items.length === 0) return showToast("أضف صنفاً على الأقل", "error");
    const serial = (data.purchases.length + 1).toString().padStart(4, "0");
    update("purchases", [...data.purchases, { id: generateId(), serial, ...form, total }]);
    update("products",  data.products.map(p => { const it = form.items.find(i => i.productId === p.id); return it ? { ...p, stock: (Number(p.stock) || 0) + it.qty } : p; }));
    showToast("تم حفظ فاتورة الشراء ✅");
    setShowForm(false); setForm({ supplierName: "", date: today(), notes: "", items: [] });
  };

  const printPurchase = (pur) => {
    const win = window.open("", "_blank");
    win.document.write(`<html dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Arial;direction:rtl;padding:20px}table{width:100%;border-collapse:collapse}th{background:#1565c0;color:#fff;padding:8px;text-align:right}td{padding:8px;border-bottom:1px solid #eee}.total{font-weight:bold;font-size:16px;margin-top:10px}@media print{button{display:none}}</style></head><body>
    <h2 style="text-align:center;color:#1565c0">فاتورة مشتريات #${pur.serial}</h2>
    <p><b>المورد:</b> ${pur.supplierName || "—"} &nbsp;|&nbsp; <b>التاريخ:</b> ${fmtDate(pur.date)}</p>
    <table><thead><tr><th>الكود</th><th>الصنف</th><th>النوع</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th>التكلفة</th><th>الإجمالي</th></tr></thead><tbody>
    ${pur.items.map(i => `<tr><td>${i.code}</td><td>${i.description}</td><td>${getLookupName(lookups.types, i.typeId)}</td><td>${getLookupName(lookups.colors, i.colorId)}</td><td>${getLookupName(lookups.sizes, i.sizeId)}</td><td>${i.qty}</td><td>${fmtNum(i.costPrice)}</td><td>${fmtNum(i.qty * i.costPrice)}</td></tr>`).join("")}
    </tbody></table>
    <div class="total" style="color:#1565c0">الإجمالي: ${fmtNum(pur.total)} ج.م</div>
    ${pur.notes ? `<p>ملاحظات: ${pur.notes}</p>` : ""}
    <script>window.print();window.close();</script></body></html>`);
    win.document.close();
  };

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>المشتريات</h2>
        <button style={S.addBtn} onClick={() => setShowForm(true)}>+ فاتورة شراء</button>
      </div>

      {showForm && (
        <div style={S.formCard}>
          <h3 style={S.formTitle}>فاتورة شراء جديدة</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={S.field}>
              <label style={S.label}>اسم المورد</label>
              <input style={S.input} placeholder="اسم المورد" value={form.supplierName} onChange={e => setForm({ ...form, supplierName: e.target.value })} />
            </div>
            <div style={S.field}>
              <label style={S.label}>التاريخ</label>
              <input style={S.input} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <label style={S.label}>🔍 بحث عن صنف</label>
          <input style={S.input} placeholder="الكود أو الوصف..." value={prodSearch} onChange={e => setProdSearch(e.target.value)} />
          {prodFiltered.length > 0 && (
            <div style={S.dropdown}>
              {prodFiltered.map(p => (
                <div key={p.id} style={S.dropdownItem} onClick={() => addItem(p)}>
                  <b>{p.code}</b> — {p.description} | {getLookupName(lookups.colors, p.colorId)} / {getLookupName(lookups.sizes, p.sizeId)} | تكلفة: {fmtNum(p.costPrice)} ج.م
                </div>
              ))}
            </div>
          )}
          {form.items.map((item, idx) => (
            <div key={idx} style={S.listRow}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{item.code} — {item.description} ({getLookupName(lookups.colors, item.colorId)} / {getLookupName(lookups.sizes, item.sizeId)})</div>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <input style={{ ...S.input, width: 70, padding: "4px 8px" }} type="number" min="1"
                    value={item.qty} onChange={e => setForm({ ...form, items: form.items.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it) })} />
                  <input style={{ ...S.input, width: 90, padding: "4px 8px" }} type="number"
                    value={item.costPrice} onChange={e => setForm({ ...form, items: form.items.map((it, i) => i === idx ? { ...it, costPrice: Number(e.target.value) } : it) })} />
                  <span style={{ alignSelf: "center", color: "#1565c0", fontSize: 12 }}>{fmtNum(item.qty * item.costPrice)} ج.م</span>
                </div>
              </div>
              <button style={S.delBtn} onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })}>🗑️</button>
            </div>
          ))}
          {form.items.length > 0 && <div style={{ ...S.totalRow, fontWeight: 700, color: "#1565c0" }}><span>الإجمالي:</span><span>{fmtNum(total)} ج.م</span></div>}
          <div style={S.field}>
            <label style={S.label}>ملاحظات</label>
            <input style={S.input} placeholder="ملاحظات..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div style={S.formBtns}>
            <button style={S.saveBtn} onClick={save}>💾 حفظ</button>
            <button style={S.cancelBtn} onClick={() => { setShowForm(false); setForm({ supplierName: "", date: today(), notes: "", items: [] }); }}>إلغاء</button>
          </div>
        </div>
      )}

      {data.purchases.length === 0 && <div style={S.empty}>لا توجد مشتريات</div>}
      {[...data.purchases].reverse().map(pur => (
        <div key={pur.id} style={S.listRow}>
          <div style={{ flex: 1 }}>
            <div style={S.rowTitle}>مشتريات #{pur.serial}</div>
            <div style={S.rowSub}>{pur.supplierName || "مورد غير محدد"} · {fmtDate(pur.date)}</div>
            <span style={{ ...S.chip, background: "#e3f2fd", color: "#1565c0", marginTop: 4 }}>{fmtNum(pur.total)} ج.م</span>
          </div>
          <button style={S.editBtn} onClick={() => printPurchase(pur)}>🖨️</button>
        </div>
      ))}
    </div>
  );
}

// ── DEPRECATIONS ──────────────────────────────────────────────────────────────
function DeprecationsPage({ data, update, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ date: today(), reason: "", notes: "", items: [] });
  const [prodSearch, setProdSearch] = useState("");
  const lookups = data.lookups || DEFAULT_LOOKUPS;
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "";

  const prodFiltered = prodSearch.length > 0
    ? data.products.filter(p => p.code?.toLowerCase().includes(prodSearch.toLowerCase()) || p.description?.includes(prodSearch))
    : [];

  const total = form.items.reduce((s, i) => s + i.qty * i.costPrice, 0);

  const save = () => {
    if (form.items.length === 0) return showToast("أضف صنفاً على الأقل", "error");
    const serial = (data.deprecations.length + 1).toString().padStart(4, "0");
    update("deprecations", [...data.deprecations, { id: generateId(), serial, ...form, costTotal: total }]);
    update("products",     data.products.map(p => { const it = form.items.find(i => i.productId === p.id); return it ? { ...p, stock: Math.max(0, (Number(p.stock) || 0) - it.qty) } : p; }));
    showToast("تم تسجيل الإهلاك ✅");
    setShowForm(false); setForm({ date: today(), reason: "", notes: "", items: [] });
  };

  return (
    <div style={S.pageWrap}>
      <div style={S.pageHeader}>
        <h2 style={S.pageTitle}>الإهلاك</h2>
        <button style={S.addBtn} onClick={() => setShowForm(true)}>+ تسجيل</button>
      </div>
      <div style={{ ...S.formCard, background: "#fff8e1", marginBottom: 8 }}>
        <p style={{ margin: 0, color: "#f57f17", fontSize: 13 }}>📌 الإهلاك يخصم الأصناف من المخزون ويحتسب سعر التكلفة من الأرباح.</p>
      </div>

      {showForm && (
        <div style={S.formCard}>
          <h3 style={S.formTitle}>تسجيل إهلاك جديد</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={S.field}>
              <label style={S.label}>السبب</label>
              <select style={S.input} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
                <option value="">-- اختر --</option>
                {["تلف", "فقدان", "عيب مصنعي", "انتهاء الموسم", "هدية / عينة", "أخرى"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div style={S.field}>
              <label style={S.label}>التاريخ</label>
              <input style={S.input} type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
          </div>
          <label style={S.label}>🔍 بحث عن صنف</label>
          <input style={S.input} placeholder="الكود أو الوصف..." value={prodSearch} onChange={e => setProdSearch(e.target.value)} />
          {prodFiltered.length > 0 && (
            <div style={S.dropdown}>
              {prodFiltered.map(p => (
                <div key={p.id} style={S.dropdownItem}
                  onClick={() => { if (!form.items.find(i => i.productId === p.id)) setForm({ ...form, items: [...form.items, { productId: p.id, code: p.code, description: p.description, colorId: p.colorId, sizeId: p.sizeId, qty: 1, costPrice: Number(p.costPrice || 0) }] }); setProdSearch(""); }}>
                  <b>{p.code}</b> — {p.description} | {getLookupName(lookups.colors, p.colorId)} / {getLookupName(lookups.sizes, p.sizeId)}
                </div>
              ))}
            </div>
          )}
          {form.items.map((item, idx) => (
            <div key={idx} style={S.listRow}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{item.code} — {item.description}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <input style={{ ...S.input, width: 70, padding: "4px 8px" }} type="number" min="1"
                    value={item.qty} onChange={e => setForm({ ...form, items: form.items.map((it, i) => i === idx ? { ...it, qty: Number(e.target.value) } : it) })} />
                  <span style={{ alignSelf: "center", color: "#e65100", fontSize: 12 }}>تكلفة: {fmtNum(item.qty * item.costPrice)} ج.م</span>
                </div>
              </div>
              <button style={S.delBtn} onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })}>🗑️</button>
            </div>
          ))}
          {form.items.length > 0 && <div style={{ ...S.totalRow, fontWeight: 700, color: "#e65100" }}><span>إجمالي التكلفة:</span><span>{fmtNum(total)} ج.م</span></div>}
          <div style={S.field}>
            <label style={S.label}>ملاحظات</label>
            <input style={S.input} placeholder="ملاحظات..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div style={S.formBtns}>
            <button style={S.saveBtn} onClick={save}>💾 حفظ</button>
            <button style={S.cancelBtn} onClick={() => { setShowForm(false); setForm({ date: today(), reason: "", notes: "", items: [] }); }}>إلغاء</button>
          </div>
        </div>
      )}

      {data.deprecations.length === 0 && <div style={S.empty}>لا يوجد إهلاك مسجل</div>}
      {[...data.deprecations].reverse().map(dep => (
        <div key={dep.id} style={S.listRow}>
          <div style={{ flex: 1 }}>
            <div style={S.rowTitle}>إهلاك #{dep.serial} {dep.reason && `· ${dep.reason}`}</div>
            <div style={S.rowSub}>{fmtDate(dep.date)} · {dep.items?.length} صنف</div>
            <span style={{ ...S.chip, background: "#fce4ec", color: "#880e4f", marginTop: 4 }}>تكلفة: {fmtNum(dep.costTotal)} ج.م</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── REPORTS ───────────────────────────────────────────────────────────────────
function ReportsPage({ data }) {
  const [type, setType] = useState("profit");
  const lookups = data.lookups || DEFAULT_LOOKUPS;
  const getLookupName = (arr, id) => (arr || []).find(x => x.id === id)?.name || id || "—";

  const activeSales       = data.invoices.filter(i => i.status !== "cancelled");
  const totalSales        = activeSales.reduce((s, i) => s + (i.total || 0), 0);
  const totalReturns      = data.returns.reduce((s, r) => s + (r.total || 0), 0);
  const totalPurchases    = data.purchases.reduce((s, p) => s + (p.total || 0), 0);
  const totalDeprecations = data.deprecations.reduce((s, d) => s + (d.costTotal || 0), 0);
  const profit = totalSales - totalReturns - totalPurchases - totalDeprecations;

  // Stats by type / color / size
  const statsByKey = (keyName) => {
    const map = {};
    activeSales.forEach(inv => {
      inv.items?.forEach(item => {
        const k = getLookupName(
          keyName === "typeId" ? lookups.types : keyName === "colorId" ? lookups.colors : lookups.sizes,
          item[keyName]
        );
        if (!map[k]) map[k] = { qty: 0, total: 0 };
        map[k].qty   += item.qty || 0;
        map[k].total += (item.qty || 0) * (item.price || 0);
      });
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  };

  const printReport = () => {
    const win = window.open("", "_blank");
    let content = "";

    if (type === "profit") {
      content = `<h2 style="color:#1a237e">تقرير الأرباح والخسائر</h2>
        <table><thead><tr><th>البيان</th><th>القيمة (ج.م)</th></tr></thead><tbody>
        <tr><td>إجمالي المبيعات</td><td style="color:green">${fmtNum(totalSales)}</td></tr>
        <tr><td>مرتجعات المبيعات</td><td style="color:red">- ${fmtNum(totalReturns)}</td></tr>
        <tr><td>إجمالي المشتريات (تكلفة)</td><td style="color:red">- ${fmtNum(totalPurchases)}</td></tr>
        <tr><td>الإهلاك (تكلفة)</td><td style="color:red">- ${fmtNum(totalDeprecations)}</td></tr>
        <tr style="background:#e8f5e9"><td><b>صافي الربح</b></td><td style="color:${profit >= 0 ? "green" : "red"}"><b>${fmtNum(profit)}</b></td></tr>
        </tbody></table>`;
    } else if (type === "sales") {
      content = `<h2 style="color:#1a237e">تقرير المبيعات</h2>
        <table><thead><tr><th>#</th><th>التاريخ</th><th>العميل</th><th>الأصناف</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th></tr></thead><tbody>
        ${activeSales.map(i => { const c = data.customers.find(x => x.id === i.customerId); return `<tr><td>${i.serial}</td><td>${fmtDate(i.date)}</td><td>${c?.name || "نقدي"}</td><td>${i.items?.length}</td><td>${fmtNum(i.total)}</td><td>${fmtNum(i.paid)}</td><td style="color:${i.remaining > 0 ? "red" : "green"}">${fmtNum(i.remaining)}</td></tr>`; }).join("")}
        <tr style="background:#e3f2fd;font-weight:bold"><td colspan="4">الإجمالي</td><td>${fmtNum(totalSales)}</td><td></td><td></td></tr>
        </tbody></table>`;
    } else if (type === "byType") {
      const stats = statsByKey("typeId");
      content = `<h2 style="color:#1a237e">تقرير المبيعات حسب النوع</h2>
        <table><thead><tr><th>النوع</th><th>عدد القطع</th><th>الإجمالي (ج.م)</th></tr></thead><tbody>
        ${stats.map(([k, v]) => `<tr><td>${k}</td><td>${v.qty}</td><td>${fmtNum(v.total)}</td></tr>`).join("")}
        </tbody></table>`;
    } else if (type === "byColor") {
      const stats = statsByKey("colorId");
      content = `<h2 style="color:#1a237e">تقرير المبيعات حسب اللون</h2>
        <table><thead><tr><th>اللون</th><th>عدد القطع</th><th>الإجمالي (ج.م)</th></tr></thead><tbody>
        ${stats.map(([k, v]) => `<tr><td>${k}</td><td>${v.qty}</td><td>${fmtNum(v.total)}</td></tr>`).join("")}
        </tbody></table>`;
    } else if (type === "bySize") {
      const stats = statsByKey("sizeId");
      content = `<h2 style="color:#1a237e">تقرير المبيعات حسب المقاس</h2>
        <table><thead><tr><th>المقاس</th><th>عدد القطع</th><th>الإجمالي (ج.م)</th></tr></thead><tbody>
        ${stats.map(([k, v]) => `<tr><td>${k}</td><td>${v.qty}</td><td>${fmtNum(v.total)}</td></tr>`).join("")}
        </tbody></table>`;
    } else if (type === "returns") {
      content = `<h2 style="color:#c62828">تقرير المرتجعات</h2>
        <table><thead><tr><th>#</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th></tr></thead><tbody>
        ${data.returns.map(r => { const c = data.customers.find(x => x.id === r.customerId); return `<tr><td>${r.serial}</td><td>${fmtDate(r.date)}</td><td>${c?.name || "—"}</td><td>${fmtNum(r.total)}</td></tr>`; }).join("")}
        <tr style="background:#fce4ec;font-weight:bold"><td colspan="3">الإجمالي</td><td>${fmtNum(totalReturns)}</td></tr>
        </tbody></table>`;
    } else if (type === "purchases") {
      content = `<h2 style="color:#1565c0">تقرير المشتريات</h2>
        <table><thead><tr><th>#</th><th>التاريخ</th><th>المورد</th><th>الإجمالي</th></tr></thead><tbody>
        ${data.purchases.map(p => `<tr><td>${p.serial}</td><td>${fmtDate(p.date)}</td><td>${p.supplierName || "—"}</td><td>${fmtNum(p.total)}</td></tr>`).join("")}
        <tr style="background:#e3f2fd;font-weight:bold"><td colspan="3">الإجمالي</td><td>${fmtNum(totalPurchases)}</td></tr>
        </tbody></table>`;
    } else if (type === "customers") {
      content = `<h2 style="color:#1a237e">كشف حساب العملاء</h2>
        <table><thead><tr><th>العميل</th><th>الهاتف</th><th>العنوان</th><th>إجمالي المبيعات</th><th>المرتجعات</th><th>الرصيد المدين</th></tr></thead><tbody>
        ${data.customers.map(c => {
          const cs = data.invoices.filter(i => i.customerId === c.id && i.status !== "cancelled").reduce((s, i) => s + (i.remaining || 0), 0);
          const cr = data.returns.filter(r => r.customerId === c.id).reduce((s, r) => s + r.total, 0);
          const bal = Number(c.balance || 0) + cs - cr;
          return `<tr><td>${c.name}</td><td>${c.phone || "—"}</td><td>${c.address || "—"}</td><td>${fmtNum(cs)}</td><td>${fmtNum(cr)}</td><td style="color:${bal > 0 ? "red" : "green"};font-weight:bold">${fmtNum(bal)}</td></tr>`;
        }).join("")}
        </tbody></table>`;
    } else if (type === "stock") {
      content = `<h2 style="color:#1a237e">تقرير المخزون</h2>
        <table><thead><tr><th>الكود</th><th>الوصف</th><th>النوع</th><th>اللون</th><th>المقاس</th><th>الكمية</th><th>التكلفة</th><th>البيع</th></tr></thead><tbody>
        ${data.products.map(p => `<tr><td>${p.code}</td><td>${p.description}</td><td>${getLookupName(lookups.types, p.typeId)}</td><td>${getLookupName(lookups.colors, p.colorId)}</td><td>${getLookupName(lookups.sizes, p.sizeId)}</td><td>${p.stock || 0}</td><td>${fmtNum(p.costPrice)}</td><td>${fmtNum(p.salePrice)}</td></tr>`).join("")}
        </tbody></table>`;
    }

    win.document.write(`<html dir="rtl"><head><meta charset="UTF-8"><style>body{font-family:Arial;direction:rtl;padding:24px;font-size:14px}h2{text-align:center;margin-bottom:16px}table{width:100%;border-collapse:collapse;margin-top:12px}th{background:#1a237e;color:#fff;padding:9px 8px;text-align:right}td{padding:8px;border-bottom:1px solid #eee}@media print{button{display:none}}</style></head><body>
    <p style="text-align:center;color:#888;margin-bottom:0">تاريخ التقرير: ${fmtDate(today())}</p>${content}
    <script>window.print();window.close();</script></body></html>`);
    win.document.close();
  };

  const reports = [
    { id: "profit",    label: "الأرباح والخسائر", icon: "📈", color: "#27ae60" },
    { id: "sales",     label: "المبيعات",          icon: "💰", color: "#1565c0" },
    { id: "byType",    label: "حسب النوع",          icon: "👕", color: "#6a1b9a" },
    { id: "byColor",   label: "حسب اللون",          icon: "🎨", color: "#00838f" },
    { id: "bySize",    label: "حسب المقاس",         icon: "📏", color: "#558b2f" },
    { id: "returns",   label: "المرتجعات",          icon: "↩️", color: "#c62828" },
    { id: "purchases", label: "المشتريات",          icon: "📦", color: "#e65100" },
    { id: "customers", label: "كشف العملاء",        icon: "👥", color: "#4527a0" },
    { id: "stock",     label: "المخزون",            icon: "🗂️", color: "#00695c" },
  ];

  // Preview stats for by-type/color/size
  const previewStats = ["byType", "byColor", "bySize"].includes(type)
    ? statsByKey(type === "byType" ? "typeId" : type === "byColor" ? "colorId" : "sizeId")
    : null;

  return (
    <div style={S.pageWrap}>
      <h2 style={S.pageTitle}>التقارير</h2>
      <div style={{ ...S.formCard, background: "linear-gradient(135deg,#e8f5e9,#e3f2fd)", marginBottom: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#27ae60" }}>{fmtNum(totalSales)}</div>
            <div style={{ fontSize: 11, color: "#666" }}>إجمالي المبيعات ج.م</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: profit >= 0 ? "#27ae60" : "#c62828" }}>{fmtNum(profit)}</div>
            <div style={{ fontSize: 11, color: "#666" }}>صافي الربح ج.م</div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, margin: "0 12px 12px" }}>
        {reports.map(r => (
          <button key={r.id}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "10px 4px", borderRadius: 12, border: `2px solid ${r.color}`, cursor: "pointer", background: type === r.id ? r.color : "#fff", color: type === r.id ? "#fff" : r.color, fontSize: 11, fontWeight: 600 }}
            onClick={() => setType(r.id)}>
            <span style={{ fontSize: 20 }}>{r.icon}</span>
            {r.label}
          </button>
        ))}
      </div>

      {/* Preview for analytics reports */}
      {previewStats && previewStats.length > 0 && (
        <div style={{ ...S.formCard, marginBottom: 8 }}>
          <h3 style={{ ...S.formTitle, marginBottom: 8 }}>
            {type === "byType" ? "🔝 الأنواع الأكثر مبيعاً" : type === "byColor" ? "🎨 الألوان الأكثر مبيعاً" : "📏 المقاسات الأكثر مبيعاً"}
          </h3>
          {previewStats.slice(0, 5).map(([k, v]) => (
            <div key={k} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 3 }}>
                <span style={{ fontWeight: 600 }}>{k}</span>
                <span style={{ color: "#27ae60" }}>{fmtNum(v.total)} ج.م · {v.qty} قطعة</span>
              </div>
              <div style={{ background: "#eee", borderRadius: 4, height: 6 }}>
                <div style={{ background: "#1a237e", height: 6, borderRadius: 4, width: `${Math.min(100, (v.total / (previewStats[0]?.[1]?.total || 1)) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ margin: "0 12px" }}>
        <button style={{ ...S.saveBtn, width: "100%" }} onClick={printReport}>
          🖨️ طباعة / PDF — {reports.find(r => r.id === type)?.label}
        </button>
      </div>
    </div>
  );
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
function SettingsPage({ data, update, showToast }) {
  const [shopName, setShopName] = useState(data.settings.shopName);
  const [lookupTab, setLookupTab] = useState("types");
  const [newVal, setNewVal] = useState("");
  const lookups = data.lookups || DEFAULT_LOOKUPS;

  const lookupConfig = {
    types:  { label: "الأنواع",   icon: "👕" },
    colors: { label: "الألوان",   icon: "🎨" },
    sizes:  { label: "المقاسات",  icon: "📏" },
  };

  const addLookup = () => {
    const trimmed = newVal.trim();
    if (!trimmed) return;
    const current = lookups[lookupTab] || [];
    if (current.find(x => x.name === trimmed)) return showToast("موجود مسبقاً", "error");
    update("lookups", { ...lookups, [lookupTab]: [...current, { id: generateId(), name: trimmed }] });
    setNewVal("");
    showToast("تم الإضافة ✅");
  };

  const delLookup = (id) => {
    update("lookups", { ...lookups, [lookupTab]: (lookups[lookupTab] || []).filter(x => x.id !== id) });
  };

  const backup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `clothing_backup_${today()}.json`;
    a.click();
    showToast("تم تصدير النسخة الاحتياطية ✅");
  };

  const restore = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.products && parsed.invoices) {
          localStorage.setItem("clothingApp_v2", ev.target.result);
          window.location.reload();
        } else showToast("ملف غير صالح", "error");
      } catch { showToast("خطأ في قراءة الملف", "error"); }
    };
    reader.readAsText(file);
  };

  return (
    <div style={S.pageWrap}>
      <h2 style={S.pageTitle}>الإعدادات</h2>

      {/* Shop Settings */}
      <div style={S.formCard}>
        <h3 style={S.formTitle}>⚙️ بيانات المتجر</h3>
        <div style={S.field}>
          <label style={S.label}>اسم المتجر</label>
          <input style={S.input} value={shopName} onChange={e => setShopName(e.target.value)} />
        </div>
        <button style={S.saveBtn} onClick={() => { update("settings", { ...data.settings, shopName }); showToast("تم الحفظ ✅"); }}>💾 حفظ</button>
      </div>

      {/* Lookup Manager */}
      <div style={S.formCard}>
        <h3 style={S.formTitle}>🗂️ إدارة القوائم</h3>
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {Object.entries(lookupConfig).map(([key, cfg]) => (
            <button key={key}
              style={{ flex: 1, padding: "8px 4px", borderRadius: 10, border: `2px solid #1a237e`, fontSize: 12, fontWeight: 700, cursor: "pointer", background: lookupTab === key ? "#1a237e" : "#fff", color: lookupTab === key ? "#fff" : "#1a237e" }}
              onClick={() => { setLookupTab(key); setNewVal(""); }}>
              {cfg.icon} {cfg.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input style={{ ...S.input, flex: 1 }} placeholder={`أضف ${lookupConfig[lookupTab].label.slice(0, -1)} جديد...`}
            value={newVal} onChange={e => setNewVal(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addLookup()} />
          <button style={{ ...S.addBtn, flexShrink: 0 }} onClick={addLookup}>+ إضافة</button>
        </div>
        <div style={{ maxHeight: 200, overflowY: "auto" }}>
          {(lookups[lookupTab] || []).length === 0 && <div style={{ color: "#bbb", textAlign: "center", padding: 12 }}>لا توجد عناصر</div>}
          {(lookups[lookupTab] || []).map(item => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 4px", borderBottom: "1px solid #f0f0f0" }}>
              <span style={{ fontSize: 14 }}>{item.name}</span>
              <button style={{ ...S.delBtn, padding: "4px 8px" }} onClick={() => delLookup(item.id)}>🗑️</button>
            </div>
          ))}
        </div>
      </div>

      {/* Backup */}
      <div style={S.formCard}>
        <h3 style={S.formTitle}>💾 النسخة الاحتياطية</h3>
        <button style={{ ...S.saveBtn, width: "100%", marginBottom: 8 }} onClick={backup}>⬇️ تصدير نسخة احتياطية</button>
        <label style={{ ...S.saveBtn, width: "100%", display: "block", textAlign: "center", cursor: "pointer", padding: "11px 0" }}>
          ⬆️ استيراد نسخة احتياطية
          <input type="file" accept=".json" onChange={restore} style={{ display: "none" }} />
        </label>
      </div>

      {/* Stats */}
      <div style={S.formCard}>
        <h3 style={S.formTitle}>📊 إحصائيات</h3>
        {[
          ["👕 الأصناف", data.products.length],
          ["👥 العملاء", data.customers.length],
          ["🧾 الفواتير", data.invoices.length],
          ["↩️ المرتجعات", data.returns.length],
          ["📦 المشتريات", data.purchases.length],
          ["📉 الإهلاك", data.deprecations.length],
        ].map(([label, val]) => (
          <div key={label} style={S.totalRow}><span>{label}</span><span style={{ fontWeight: 700 }}>{val}</span></div>
        ))}
      </div>

      <div style={{ ...S.formCard, border: "2px solid #ffcdd2" }}>
        <h3 style={{ ...S.formTitle, color: "#c62828" }}>⚠️ خطر</h3>
        <button style={{ ...S.delBtn, width: "100%", padding: 12, borderRadius: 10, fontSize: 14 }}
          onClick={() => { if (window.confirm("⚠️ هل أنت متأكد من حذف جميع البيانات؟ لا يمكن التراجع!")) { localStorage.removeItem("clothingApp_v2"); window.location.reload(); } }}>
          🗑️ حذف جميع البيانات
        </button>
      </div>
    </div>
  );
}

// ── STYLES ────────────────────────────────────────────────────────────────────
const S = {
  app:          { maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: "#f5f6fa", fontFamily: "'Cairo','Segoe UI',sans-serif", direction: "rtl" },
  header:       { background: "linear-gradient(135deg,#1a237e,#283593)", color: "#fff", padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,.2)" },
  headerTitle:  { fontSize: 17, fontWeight: 700 },
  content:      { paddingBottom: 80 },
  bottomNav:    { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "#fff", borderTop: "1px solid #e0e0e0", display: "flex", justifyContent: "space-around", zIndex: 100, boxShadow: "0 -2px 8px rgba(0,0,0,.08)" },
  navBtn:       { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "5px 0 3px", border: "none", background: "transparent", cursor: "pointer", color: "#9e9e9e", minWidth: 0 },
  navBtnActive: { color: "#1a237e" },
  navLabel:     { fontSize: 9, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 46 },
  toast:        { position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)", color: "#fff", padding: "10px 24px", borderRadius: 24, fontWeight: 600, zIndex: 999, fontSize: 14, boxShadow: "0 4px 12px rgba(0,0,0,.2)", whiteSpace: "nowrap" },
  pageWrap:     { padding: "4px 0 8px" },
  pageHeader:   { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 12px 6px" },
  pageTitle:    { margin: 0, fontSize: 19, fontWeight: 700, color: "#1a237e", padding: "8px 12px 0" },
  sectionTitle: { margin: "6px 0 4px", fontSize: 14, fontWeight: 700, color: "#37474f" },
  search:       { display: "block", width: "calc(100% - 24px)", margin: "0 12px 8px", padding: "9px 13px", borderRadius: 12, border: "1.5px solid #e0e0e0", fontSize: 14, background: "#fff", boxSizing: "border-box" },
  filterSelect: { flex: "1 0 80px", padding: "6px 8px", borderRadius: 8, border: "1.5px solid #e0e0e0", fontSize: 12, background: "#fff", cursor: "pointer" },
  formCard:     { margin: "0 12px 8px", background: "#fff", borderRadius: 16, padding: 14, boxShadow: "0 2px 8px rgba(0,0,0,.06)" },
  formTitle:    { margin: "0 0 10px", fontSize: 15, fontWeight: 700, color: "#1a237e" },
  field:        { marginBottom: 8 },
  label:        { display: "block", fontSize: 12, color: "#666", marginBottom: 3, fontWeight: 600 },
  input:        { width: "100%", padding: "9px 11px", borderRadius: 10, border: "1.5px solid #e0e0e0", fontSize: 14, background: "#fafafa", boxSizing: "border-box", direction: "rtl" },
  formBtns:     { display: "flex", gap: 8, marginTop: 10 },
  saveBtn:      { flex: 1, padding: "10px 0", background: "linear-gradient(135deg,#1a237e,#283593)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: "pointer" },
  cancelBtn:    { flex: 1, padding: "10px 0", background: "#f5f5f5", color: "#555", border: "none", borderRadius: 10, fontWeight: 600, fontSize: 14, cursor: "pointer" },
  listRow:      { display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", background: "#fff", margin: "0 12px 6px", borderRadius: 12, boxShadow: "0 1px 4px rgba(0,0,0,.05)" },
  rowTitle:     { fontWeight: 600, fontSize: 14, color: "#212121" },
  rowSub:       { fontSize: 12, color: "#9e9e9e", marginTop: 2 },
  rowActions:   { display: "flex", gap: 6 },
  editBtn:      { padding: "6px 10px", background: "#e3f2fd", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15 },
  delBtn:       { padding: "6px 10px", background: "#fce4ec", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 15 },
  addBtn:       { padding: "8px 13px", background: "linear-gradient(135deg,#1a237e,#283593)", color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer", whiteSpace: "nowrap" },
  badge:        { background: "#e8eaf6", color: "#3949ab", padding: "2px 7px", borderRadius: 6, fontSize: 12, fontWeight: 700 },
  chip:         { display: "inline-block", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600 },
  empty:        { textAlign: "center", color: "#ccc", padding: "40px 0", fontSize: 14 },
  totalRow:     { display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 14, color: "#37474f" },
  cardGrid:     { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "6px 12px" },
  statCard:     { background: "#fff", borderRadius: 14, padding: "12px 8px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,.06)", cursor: "pointer" },
  cardLabel:    { fontSize: 11, color: "#9e9e9e", marginTop: 3 },
  dropdown:     { border: "1.5px solid #e0e0e0", borderRadius: 10, marginTop: 4, maxHeight: 180, overflowY: "auto", background: "#fff" },
  dropdownItem: { padding: "9px 12px", borderBottom: "1px solid #f5f5f5", cursor: "pointer", fontSize: 13, display: "flex", flexDirection: "column", gap: 2 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  body{margin:0;padding:0;background:#f5f6fa}
  input,select,button{font-family:'Cairo',sans-serif;outline:none}
  input:focus,select:focus{border-color:#1a237e!important;box-shadow:0 0 0 3px rgba(26,35,126,.1)}
  ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-thumb{background:#ddd;border-radius:4px}
`;
