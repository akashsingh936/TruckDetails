import React, { useEffect, useState, useCallback } from "react";

// const API_BASE = (
//   process.env.REACT_APP_API_URL || "http://localhost:5000"
// ).replace(/\/+$/, "");



const API_BASE = (
  process.env.REACT_APP_API_URL ||
  "https://truckdetails-2.onrender.com"
).replace(/\/+$/, "");


const emptyForm = {
  companyName: "",
  truckNumber: "",
  driverName: "",
  phone: "",
  dlNumber: "",
};

function App() {
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [existingRecord, setExistingRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 680 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 680);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const fetchTrucks = useCallback(async (query = "") => {
    setLoading(true);
    try {
      const url = query.trim()
        ? `${API_BASE}/api/trucks?search=${encodeURIComponent(query.trim())}`
        : `${API_BASE}/api/trucks`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) setRecords(Array.isArray(data) ? data : []);
    } catch {
      setMessage({
        text: "Backend se data load nahi ho paya. Local MongoDB / server check karein.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchTrucks(searchTerm), 250);
    return () => clearTimeout(timer);
  }, [searchTerm, fetchTrucks]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setExistingRecord(null);
    setMessage({ text: "", type: "" });
    setFormData({
      companyName: item.companyName,
      truckNumber: item.truckNumber,
      driverName: item.driverName,
      phone: item.phone,
      dlNumber: item.dlNumber,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleDelete = async (id, truckNumber) => {
    if (!window.confirm(`${truckNumber} ka record delete karna hai?`)) return;
    try {
      const res = await fetch(`${API_BASE}/api/trucks/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ text: data.message || "Delete nahi ho paya.", type: "error" });
        return;
      }
      if (editingId === id) cancelEdit();
      setMessage({ text: data.message || "Record delete ho gaya.", type: "success" });
      fetchTrucks(searchTerm);
    } catch {
      setMessage({ text: "Network error while deleting.", type: "error" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text: "", type: "" });
    setExistingRecord(null);

    const isEditing = Boolean(editingId);
    const endpoint = isEditing
      ? `${API_BASE}/api/trucks/${editingId}`
      : `${API_BASE}/api/trucks`;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: formData.companyName.trim(),
          truckNumber: formData.truckNumber.trim().toUpperCase(),
          driverName: formData.driverName.trim(),
          phone: formData.phone.trim(),
          dlNumber: formData.dlNumber.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (res.status === 409) {
        setMessage({
          text: data.message || "Yeh truck pehle se registered hai!",
          type: "error",
        });
        setExistingRecord(data.existingRecord || null);
        return;
      }

      if (!res.ok) {
        setMessage({ text: data.message || "Save nahi ho paya.", type: "error" });
        return;
      }

      setMessage({
        text: data.message || (isEditing ? "Update ho gaya!" : "Add ho gaya!"),
        type: "success",
      });
      setEditingId(null);
      setFormData(emptyForm);
      fetchTrucks(searchTerm);
    } catch {
      setMessage({ text: "Network error: Backend reachable nahi hai.", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      backgroundColor: "#eef2f6",
      padding: isMobile ? "12px" : "28px 16px",
      fontFamily: "Arial, sans-serif",
      boxSizing: "border-box",
    },
    container: {
      maxWidth: "1040px",
      margin: "0 auto",
      padding: isMobile ? "14px" : "22px",
      backgroundColor: "#f9fafb",
      borderRadius: "10px",
      boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
      boxSizing: "border-box",
    },
    heading: {
      textAlign: "center",
      color: "#1f2937",
      margin: "0 0 18px 0",
      fontSize: isMobile ? "20px" : "26px",
    },
    form: {
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
      gap: "14px",
      backgroundColor: "#ffffff",
      padding: isMobile ? "14px" : "20px",
      borderRadius: "8px",
      border: "1px solid #d1d5db",
    },
    inputGroup: { display: "flex", flexDirection: "column" },
    fullWidth: {
      gridColumn: isMobile ? "span 1" : "span 2",
      display: "flex",
      flexDirection: "column",
    },
    label: { fontSize: "13px", fontWeight: "bold", marginBottom: "5px", color: "#374151" },
    input: {
      padding: "10px 12px",
      fontSize: "14px",
      borderRadius: "6px",
      border: "1px solid #cbd5e1",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
    },
    actionRow: {
      gridColumn: isMobile ? "span 1" : "span 2",
      display: "flex",
      gap: "10px",
      flexDirection: isMobile ? "column" : "row",
    },
    submitBtn: {
      flex: 1,
      padding: "12px",
      backgroundColor: submitting ? "#6c9bd2" : editingId ? "#0f766e" : "#007bff",
      color: "#ffffff",
      fontSize: "15px",
      fontWeight: "bold",
      border: "none",
      borderRadius: "6px",
      cursor: submitting ? "not-allowed" : "pointer",
    },
    cancelBtn: {
      padding: "12px 18px",
      backgroundColor: "#64748b",
      color: "#ffffff",
      fontSize: "14px",
      fontWeight: "bold",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
    },
    messageBox: (type) => ({
      marginTop: "14px",
      padding: "12px 14px",
      borderRadius: "6px",
      fontWeight: "bold",
      fontSize: "14px",
      backgroundColor: type === "error" ? "#fee2e2" : "#dcfce7",
      color: type === "error" ? "#991b1b" : "#166534",
      border: type === "error" ? "1px solid #fca5a5" : "1px solid #86efac",
    }),
    existingCard: {
      marginTop: "14px",
      padding: "14px 16px",
      backgroundColor: "#fffbeb",
      border: "1px solid #fcd34d",
      borderRadius: "8px",
      color: "#1f2937",
      fontSize: "14px",
    },
    searchHeader: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      justifyContent: "space-between",
      alignItems: isMobile ? "stretch" : "center",
      marginTop: "26px",
      marginBottom: "10px",
      gap: "10px",
    },
    searchBar: { display: "flex", gap: "8px", width: isMobile ? "100%" : "auto" },
    searchInput: {
      padding: "9px 12px",
      fontSize: "14px",
      borderRadius: "6px",
      border: "1px solid #007bff",
      outline: "none",
      width: isMobile ? "100%" : "240px",
      boxSizing: "border-box",
    },
    clearBtn: {
      padding: "9px 12px",
      backgroundColor: "#64748b",
      color: "#ffffff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "13px",
      whiteSpace: "nowrap",
    },
    tableWrap: {
      width: "100%",
      overflowX: "auto",
      backgroundColor: "#ffffff",
      borderRadius: "8px",
      border: "1px solid #e5e7eb",
    },
    table: { width: "100%", minWidth: "780px", borderCollapse: "collapse" },
    th: {
      backgroundColor: "#1f2937",
      color: "#ffffff",
      padding: "10px",
      textAlign: "left",
      fontSize: "13px",
      whiteSpace: "nowrap",
    },
    td: {
      padding: "10px",
      borderTop: "1px solid #e5e7eb",
      fontSize: "13px",
      color: "#111827",
      whiteSpace: "nowrap",
    },
    editBtn: {
      padding: "5px 10px",
      marginRight: "6px",
      backgroundColor: "#f59e0b",
      color: "#ffffff",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      fontSize: "12px",
      fontWeight: "bold",
    },
    deleteBtn: {
      padding: "5px 10px",
      backgroundColor: "#dc2626",
      color: "#ffffff",
      border: "none",
      borderRadius: "4px",
      cursor: "pointer",
      fontSize: "12px",
      fontWeight: "bold",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.heading}>Transport Gate Entry System</h2>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fullWidth}>
            <label style={styles.label}>Truck Company Name</label>
            <input
              type="text"
              name="companyName"
              placeholder="e.g. VRL Logistics / Blue Dart"
              value={formData.companyName}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Truck Number</label>
            <input
              type="text"
              name="truckNumber"
              placeholder="e.g. MH12AB1234"
              value={formData.truckNumber}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Driver Name</label>
            <input
              type="text"
              name="driverName"
              placeholder="Driver ka naam"
              value={formData.driverName}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="10 digit mobile number"
              value={formData.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>DL Number</label>
            <input
              type="text"
              name="dlNumber"
              placeholder="Driving Licence No."
              value={formData.dlNumber}
              onChange={handleChange}
              required
              style={styles.input}
            />
          </div>

          <div style={styles.actionRow}>
            <button type="submit" disabled={submitting} style={styles.submitBtn}>
              {submitting
                ? "Saving..."
                : editingId
                  ? "Update Truck Details"
                  : "Add Truck Details"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} style={styles.cancelBtn}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {message.text && (
          <div style={styles.messageBox(message.type)}>{message.text}</div>
        )}

        {existingRecord && (
          <div style={styles.existingCard}>
            <h4 style={{ margin: "0 0 8px 0", color: "#b45309" }}>
              Existing Truck Details:
            </h4>
            <p style={{ margin: "3px 0" }}><strong>Company:</strong> {existingRecord.companyName}</p>
            <p style={{ margin: "3px 0" }}><strong>Truck No.:</strong> {existingRecord.truckNumber}</p>
            <p style={{ margin: "3px 0" }}><strong>Driver:</strong> {existingRecord.driverName}</p>
            <p style={{ margin: "3px 0" }}><strong>Phone:</strong> {existingRecord.phone}</p>
            <p style={{ margin: "3px 0" }}><strong>DL No.:</strong> {existingRecord.dlNumber}</p>
            <p style={{ margin: "3px 0" }}>
              <strong>Entry Time:</strong>{" "}
              {existingRecord.createdAt
                ? new Date(existingRecord.createdAt).toLocaleString("en-IN")
                : "-"}
            </p>
          </div>
        )}

        <div style={styles.searchHeader}>
          <h3 style={{ margin: 0, color: "#1f2937", fontSize: "18px" }}>
            Registered Trucks ({records.length})
          </h3>
          <div style={styles.searchBar}>
            <input
              type="text"
              placeholder="Search by Truck No..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm("")} style={styles.clearBtn}>
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p style={{ color: "#4b5563" }}>Loading records...</p>
        ) : records.length === 0 ? (
          <p style={{ color: "#6b7280" }}>
            {searchTerm
              ? `"${searchTerm}" se match karne wala koi truck nahi mila.`
              : "Abhi tak koi truck add nahi hua hai."}
          </p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Company</th>
                  <th style={styles.th}>Truck No.</th>
                  <th style={styles.th}>Driver Name</th>
                  <th style={styles.th}>Phone</th>
                  <th style={styles.th}>DL No.</th>
                  <th style={styles.th}>Entry Time</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((item) => (
                  <tr key={item._id}>
                    <td style={styles.td}>{item.companyName}</td>
                    <td style={styles.td}>{item.truckNumber}</td>
                    <td style={styles.td}>{item.driverName}</td>
                    <td style={styles.td}>{item.phone}</td>
                    <td style={styles.td}>{item.dlNumber}</td>
                    <td style={styles.td}>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString("en-IN")
                        : "-"}
                    </td>
                    <td style={styles.td}>
                      <button type="button" onClick={() => startEdit(item)} style={styles.editBtn}>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id, item.truckNumber)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
