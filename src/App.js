import React, { useEffect, useState } from "react";
import Auth from "./Auth";
import "./App.css";
import Suppliers from "./supplier";
import Inventory from "./inventory";

function App() {
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [page, setPage] = useState("Dashboard");

  
  const [medicines, setMedicines] = useState(() => {
  const saved = localStorage.getItem("pharmacy_medicines");
  return saved ? JSON.parse(saved) : [
    {
      id: 1,
      name: "Paracetamol",
      category: "Tablet",
      price: 5,
      stock: 100,
      expiry: "2027-10-15"
    },
    {
      id: 2,
      name: "Crocin",
      category: "Tablet",
      price: 10,
      stock: 50,
      expiry: "2027-08-15"
    },
    {
      id: 3,
      name: "Cough Syrup",
      category: "Syrup",
      price: 80,
      stock: 8,
      expiry: "2027-10-10"
    },
    {
      id: 4,
      name: "Vitamin C",
      category: "Vitamin",
      price: 25,
      stock: 4,
      expiry: "2028-01-01"
    }
  ];
});
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    expiry: "",
  });

  const [cart, setCart] = useState([]);
  const [sales, setSales] = useState(0);
  const [bills, setBills] = useState([]);

  // Customer Details
  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");

  useEffect(() => {
    localStorage.setItem("pharmacy_medicines", JSON.stringify(medicines));
  }, [medicines]);
  
 useEffect(() => {
  fetch("http://localhost:8080/api/medicines")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Backend connection failed");
      }
      return response.json();
    })
    .then((data) => {
      const updatedData = data.map((m) => ({
        ...m,
        category: "Tablet",
        stock: m.quantity,
        expiry: m.expiry || m.expiryDate || ""
      }));

      setMedicines(updatedData);
    })
    .catch((error) => {
      console.log("Backend Error:", error);
    });
    }, []);
    
    useEffect(() => {
  fetch("http://localhost:8080/api/bills")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Bills fetch failed");
      }
      return response.json();
    })
    .then((data) => {
      setBills(data);
    })
    .catch((error) => {
      console.error("Bills Error:", error);
    });
}, []);

  const lowStock = medicines.filter((m) => m.stock <= 10).length;

  const filteredMedicines = medicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  function openAddForm() {
    setEditingId(null);
    setForm({
      name: "",
      category: "",
      price: "",
      stock: "",
      expiry: "",
    });
    setShowForm(true);
  }


   async function saveMedicine(e) {
   e.preventDefault();

  if (editingId !== null) {
  try {
    const response = await fetch(
      `http://localhost:8080/api/medicines/${editingId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          quantity: Number(form.stock),
          manufacturer: "Medicare Pharma",
          expiry: form.expiry,
        })
      }
    );

    if (!response.ok) {
      throw new Error("Medicine update failed");
    }

    setMedicines((prev) =>
      prev.map((m) =>
        m.id === editingId
          ? {
              ...m,
              ...form,
              price: Number(form.price),
              stock: Number(form.stock)
            }
          : m
      )
    );

    setShowForm(false);
    setEditingId(null);

    alert("Medicine updated successfully!");
  } catch (error) {
    alert(error.message);
  }

  return;
}
  try {
    const response = await fetch(
      "http://localhost:8080/api/medicines",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          quantity: Number(form.stock),
          manufacturer: "MediCare Pharma",
          expiry: form.expiry,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Medicine save failed");
    }

    const data = await response.json();

    setMedicines((prev) => [
      ...prev,
      {
        id: data.id,
        name: data.name,
        category: form.category,
        price: data.price,
        stock: data.quantity,
        expiry: form.expiry,
      },
    ]);

    setShowForm(false);
    setEditingId(null);

    alert("Medicine saved successfully!");

  } catch (error) {
    alert(error.message);
  }
}

  async function deleteMedicine(id) {
  if (!window.confirm("Delete this medicine?")) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:8080/api/medicines/${id}`,
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Medicine delete failed");
    }

    setMedicines((prev) =>
      prev.filter((m) => m.id !== id)
    );

    alert("Medicine deleted successfully!");

  } catch (error) {
    alert(error.message);
  }
}

  function editMedicine(m) {
  setEditingId(m.id);

  setForm({
    name: m.name || "",
    category: m.category || "",
    price: String(m.price ?? ""),
    stock: String(m.stock ?? ""),
    expiry: /^\d{4}-\d{2}-\d{2}$/.test(m.expiry || "")
  ? m.expiry
  : ""
  });

  setShowForm(true);
}
  function addToCart(medicine) {
    if (medicine.stock <= 0) {
      alert("Stock is not available!");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === medicine.id);

      if (existing) {
        if (existing.qty >= medicine.stock) {
          alert("Maximum available stock reached!");
          return prev;
        }

        return prev.map((item) =>
          item.id === medicine.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...prev, { ...medicine, qty: 1 }];
    });
  }

  function changeQty(id, qty) {
    const medicine = medicines.find((m) => m.id === id);
    if (!medicine) return;

    const newQty = Number(qty);

    if (newQty < 1) return;

    if (newQty > medicine.stock) {
      alert("Not enough stock available!");
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, qty: newQty } : item
      )
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // Generate Bill
async function generateBill() {
  if (cart.length === 0) {
    alert("Please add medicines to the cart!");
    return;
  }

  if (!customerName.trim()) {
    alert("Please enter customer name!");
    return;
  }

  if (!/^[6-9]\d{9}$/.test(customerMobile)) {
    alert("Please enter valid 10 digit mobile number!");
    return;
  }

  const insufficient = cart.find((item) => {
    const stockItem = medicines.find((m) => m.id === item.id);
    return !stockItem || stockItem.stock < item.qty;
  });

  if (insufficient) {
    alert("Insufficient stock for " + insufficient.name);
    return;
  }

  const billData = {
    customerName: customerName,
    customerMobile: customerMobile,
    total: total
  };

  try {
    const response = await fetch("http://localhost:8080/api/bills", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(billData)
    });

    if (!response.ok) {
      throw new Error("Bill save failed");
    }

    const savedBill = await response.json();

    setMedicines((prev) =>
      prev.map((m) => {
        const sold = cart.find((item) => item.id === m.id);

        return sold
          ? { ...m, stock: m.stock - sold.qty }
          : m;
      })
    );

    setSales((prev) => prev + total);

    alert(
      "Bill saved successfully!\nBill ID: " +
      savedBill.id +
      "\nCustomer: " +
      customerName +
      "\nTotal: ₹" +
      total
    );

    setCart([]);
    setCustomerName("");
    setCustomerMobile("");

  } catch (error) {
    alert("Error saving bill! Please check Spring Boot Backend.");
    console.error(error);
  }
}

  const menu = [
    "Dashboard",
    "Medicines",
    "Billing",
    "Inventory",
    "Suppliers",
  ];
  if (!loggedInUser) {
  return (
    <Auth
      onLogin={(user) => setLoggedInUser(user)}
    />
  );
}
  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="brand">💊 MediStore</h2>
        <p className="side-label">MAIN MENU</p>

        {menu.map((item) => (
          <button
            key={item}
            className={`nav-btn ${page === item ? "active" : ""}`}
            onClick={() => {
              setPage(item);
              setShowForm(false);
            }}
          >
            {item === "Dashboard" && "🏠"}
            {item === "Medicines" && "💊"}
            {item === "Billing" && "🧾"}
            {item === "Inventory" && "📦"}
            {item === "Suppliers" && "🚚"}
            &nbsp; {item}
          </button>
        ))}

        <div className="sidebar-bottom">
          <p>Pharmacy Management</p>
          <small>React Frontend</small>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">

        <header className="topbar">
          <h2>{page}</h2>
          <div className="profile">👤 Admin</div>
        </header>

        {/* Dashboard */}
        {page === "Dashboard" && (
          <>
            <h1>Dashboard Overview</h1>

            <p className="subtitle">
              Welcome to your pharmacy management system.
            </p>

            <div className="stats">

              <div className="stat-card blue">
                <span>Total Medicines</span>
                <h2>{medicines.length}</h2>
                <p>Medicine types</p>
              </div>

              <div className="stat-card green">
                <span>Total Stock Units</span>
                <h2>
                  {medicines.reduce(
                    (sum, m) => sum + m.stock,
                    0
                  )}
                </h2>
                <p>Units available</p>
              </div>

              <div className="stat-card orange">
                <span>Low Stock</span>
                <h2>{lowStock}</h2>
                <p>Needs attention</p>
              </div>

              <div className="stat-card purple">
                <span>Total Sales</span>
                <h2>₹{sales}</h2>
                <p>Session sales</p>
              </div>

            </div>

            <div className="panel">
              <h3>Recent Medicines</h3>

              <MedicineTable
                medicines={medicines}
                editMedicine={editMedicine}
                deleteMedicine={deleteMedicine}
              />

              <button
                className="primary-btn"
                onClick={() => setPage("Medicines")}
              >
                View All Medicines →
              </button>
            </div>
          </>
        )}

        {/* Medicines */}
        {page === "Medicines" && (
          <>
            <div className="page-heading">
              <div>
                <h1>Medicine Management</h1>
                <p className="subtitle">
                  Manage your medicine inventory
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={openAddForm}
              >
                + Add Medicine
              </button>
            </div>

            <div className="panel">
              <input
                className="search"
                placeholder="🔍 Search medicine..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <MedicineTable
                medicines={filteredMedicines}
                editMedicine={editMedicine}
                deleteMedicine={deleteMedicine}
              />
            </div>
          </>
        )}

        {/* Billing */}
        {page === "Billing" && (
          <>
            <h1>Billing & Sales</h1>

            <p className="subtitle">
              Select medicines and create customer bill.
            </p>

            <div className="billing-grid">

              {/* Available Medicines */}
              <div className="panel">
                <h3>Available Medicines</h3>

                <input
                  className="search"
                  placeholder="🔍 Search medicine..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {filteredMedicines.map((m) => (
                  <div
                    className="medicine-option"
                    key={m.id}
                  >
                    <div>
                      <strong>{m.name}</strong>
                      <p>
                        ₹{m.price} · Stock: {m.stock}
                      </p>
                    </div>

                    <button
                      className="small-btn"
                      disabled={m.stock === 0}
                      onClick={() => addToCart(m)}
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>

              {/* Current Bill */}
              <div className="panel">

                <h3>🛒 Current Bill</h3>

                {/* Customer Details */}
                <div className="customer-details">

                  <h3>Customer Details</h3>

                  <label>Customer Name</label>

                  <input
                    type="text"
                    className="search"
                    placeholder="Enter customer name"
                    value={customerName}
                    onChange={(e) =>
                      setCustomerName(e.target.value)
                    }
                  />

                  <label>Mobile Number</label>

                  <input
                    type="tel"
                    className="search"
                    placeholder="Enter 10 digit mobile number"
                    maxLength="10"
                    value={customerMobile}
                    onChange={(e) =>
                      setCustomerMobile(
                        e.target.value.replace(/\D/g, "")
                      )
                    }
                  />

                </div>

                {cart.length === 0 && (
                  <p className="empty">Cart is empty</p>
                )}

                {cart.map((item) => (
                  <div
                    className="cart-item"
                    key={item.id}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <p>₹{item.price} each</p>
                    </div>

                    <input
                      type="number"
                      min="1"
                      max={
                        medicines.find(
                          (m) => m.id === item.id
                        )?.stock || 1
                      }
                      value={item.qty}
                      onChange={(e) =>
                        changeQty(item.id, e.target.value)
                      }
                    />

                    <strong>
                      ₹{item.price * item.qty}
                    </strong>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        setCart((prev) =>
                          prev.filter((c) => c.id !== item.id)
                        )
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}

                <div className="bill-total">
                  <span>Grand Total</span>
                  <h2>₹{total}</h2>
                </div>

                <button
                  className="primary-btn full"
                  onClick={generateBill}
                >
                  Generate Bill
                </button>

                <button
                  className="secondary-btn full"
                  onClick={() => setCart([])}
                >
                  Clear Cart
                </button>

              </div>
            </div>
          </>
        )}

        {/* Inventory */}
        {page === "Inventory" && (
          <Inventory
            medicines={medicines}
            setMedicines={setMedicines}
          />
        )}

        {/* Suppliers */}
        {page === "Suppliers" && <Suppliers />}

      </main>

      {/* Add / Edit Medicine Form */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>
              {editingId !== null
                ? "Edit Medicine"
                : "Add New Medicine"}
            </h2>

            <form onSubmit={saveMedicine}>

              <label>Medicine Name</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Medicine name"
              />

              <label>Category</label>
              <input
                required
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                placeholder="Tablet / Syrup / etc."
              />

              <label>Price (₹)</label>
              <input
                required
                type="number"
                min="0"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
              />

              <label>Stock Quantity</label>
              <input
                required
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: e.target.value })
                }
              />

              <label>Expiry Date</label>
              <input
                required
                type="date"
                value={form.expiry}
                onChange={(e) =>
                  setForm({ ...form, expiry: e.target.value })
                }
              />

              <div className="form-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  {editingId !== null
                    ? "Update"
                    : "Save Medicine"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Medicine Table
function MedicineTable({
  medicines,
  editMedicine,
  deleteMedicine,
}) {
  return (
    <div className="table-wrap">

      <table>
        <thead>
          <tr>
            <th>Medicine Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Expiry Date</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {medicines.map((m) => (
            <tr key={m.id}>

              <td>
                <strong>{m.name}</strong>
              </td>

              <td>{m.category}</td>

              <td>₹{m.price}</td>

              <td>
                <span
                  className={`stock-badge ${
                    m.stock <= 10 ? "low" : "good"
                  }`}
                >
                  {m.stock}
                </span>
              </td>

              <td>{m.expiry}</td>

              <td className="actions">

                <button
                  className="edit-btn"
                  onClick={() => editMedicine(m)}
                >
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteMedicine(m.id)}
                >
                  Delete
                </button>

              </td>
            </tr>
          ))}

          {medicines.length === 0 && (
            <tr>
              <td colSpan="6" className="empty">
                No medicines found
              </td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
}

export default App;