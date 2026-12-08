import React, { useEffect, useState } from "react";

function Suppliers() {
  const [suppliers, setSuppliers] = useState(() => {
    const saved = localStorage.getItem("pharmacy_suppliers");
    return saved ? JSON.parse(saved) : [];
  });

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    medicine: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "pharmacy_suppliers",
      JSON.stringify(suppliers)
    );
  }, [suppliers]);

  function openAddForm() {
    setEditingId(null);
    setForm({
      name: "",
      phone: "",
      email: "",
      address: "",
      medicine: "",
    });
    setShowForm(true);
  }

  function editSupplier(supplier) {
    setEditingId(supplier.id);
    setForm({ ...supplier });
    setShowForm(true);
  }

  function saveSupplier(e) {
    e.preventDefault();

    if (editingId !== null) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingId ? { ...s, ...form } : s
        )
      );
    } else {
      setSuppliers((prev) => [
        ...prev,
        { ...form, id: Date.now() },
      ]);
    }

    setShowForm(false);
    setEditingId(null);
  }

  function deleteSupplier(id) {
    if (window.confirm("Delete this supplier?")) {
      setSuppliers((prev) =>
        prev.filter((s) => s.id !== id)
      );
    }
  }

  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.medicine.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Supplier Management</h1>
          <p className="subtitle">
            Manage supplier details and medicine purchases.
          </p>
        </div>

        <button className="primary-btn" onClick={openAddForm}>
          + Add Supplier
        </button>
      </div>

      <div className="stats">
        <div className="stat-card blue">
          <span>Total Suppliers</span>
          <h2>{suppliers.length}</h2>
          <p>Registered suppliers</p>
        </div>
      </div>

      <div className="panel">
        <input
          className="search"
          placeholder="🔍 Search supplier or medicine..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Medicine</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSuppliers.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.phone}</td>
                  <td>{s.email || "N/A"}</td>
                  <td>{s.medicine}</td>
                  <td>{s.address}</td>
                  <td className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => editSupplier(s)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteSupplier(s.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredSuppliers.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty">
                    No suppliers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
                ? "Edit Supplier"
                : "Add New Supplier"}
            </h2>

            <form onSubmit={saveSupplier}>
              <label>Supplier Name</label>
              <input
                required
                placeholder="Enter supplier name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />

              <label>Phone Number</label>
              <input
                required
                type="tel"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <label>Email</label>
              <input
                type="email"
                placeholder="Enter email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
              />

              <label>Medicine Supplied</label>
              <input
                required
                placeholder="Enter medicine name"
                value={form.medicine}
                onChange={(e) =>
                  setForm({ ...form, medicine: e.target.value })
                }
              />

              <label>Address</label>
              <input
                required
                placeholder="Enter supplier address"
                value={form.address}
                onChange={(e) =>
                  setForm({ ...form, address: e.target.value })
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

                <button type="submit" className="primary-btn">
                  {editingId !== null ? "Update Supplier" : "Save Supplier"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Suppliers;