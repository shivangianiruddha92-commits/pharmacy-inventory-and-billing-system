import React, { useState } from "react";

function Inventory({ medicines, setMedicines }) {
  const [form, setForm] = useState(null);
  const [batchNo, setBatchNo] = useState("");
  const [qty, setQty] = useState("");
  const [expiry, setExpiry] = useState("");

  const [batchData, setBatchData] = useState({});

  const today = new Date().toISOString().split("T")[0];

  const lowStock = medicines.filter(m => m.stock <= 10).length;

  const expired = medicines.filter(m => m.expiry < today).length;

  function addStock(e) {
    e.preventDefault();

    setMedicines(prev =>
      prev.map(m =>
        m.id === form.id
          ? { ...m, stock: m.stock + Number(qty), expiry }
          : m
      )
    );

    setBatchData(prev => ({
      ...prev,
      [form.id]: batchNo
    }));

    alert("Stock Added Successfully!");

    setForm(null);
  }

  return (
    <div>
      <h1>Inventory Management</h1>
      <p className="subtitle">Manage stock and expiry details</p>

      <div className="inventory-cards">
        <div className="inventory-card">
          <span>Total Medicines</span>
          <h2>{medicines.length}</h2>
        </div>

        <div className="inventory-card">
          <span>Low Stock</span>
          <h2>{lowStock}</h2>
        </div>

        <div className="inventory-card">
          <span>Expired Medicines</span>
          <h2>{expired}</h2>
        </div>
      </div>

      <div className="panel">
        <h3>Stock Inventory</h3>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Batch No.</th>
                <th>Stock</th>
                <th>Expiry Date</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {medicines.map(m => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>{batchData[m.id] || "N/A"}</td>
                  <td>{m.stock}</td>
                  <td>{m.expiry}</td>
                  <td>₹{m.price}</td>
                  <td>
                    {m.expiry < today
                      ? "Expired"
                      : m.stock <= 10
                      ? "Low Stock"
                      : "Available"}
                  </td>
                  <td>
                    <button
                      className="small-btn"
                      onClick={() => {
                        setForm(m);
                        setBatchNo("");
                        setQty("");
                        setExpiry(m.expiry);
                      }}
                    >
                      + Stock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Stock - {form.name}</h2>

            <form onSubmit={addStock}>
              <label>Batch Number</label>
              <input
                required
                value={batchNo}
                onChange={e => setBatchNo(e.target.value)}
              />

              <label>Quantity</label>
              <input
                type="number"
                min="1"
                required
                value={qty}
                onChange={e => setQty(e.target.value)}
              />

              <label>Expiry Date</label>
              <input
              type="date"
              required
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              />
                
              <div className="form-actions">
                <button type="button" className="secondary-btn" onClick={() => setForm(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary-btn">
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;