import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

type Tx = {
  _id: string;
  amount: number;
  type: string;
  description?: string;
  createdAt: string;
};

export default function Transactions() {
  const [docs, setDocs] = useState<Tx[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<number | "">("");
  const [desc, setDesc] = useState("");
  const { user, logout } = useAuth();

  const fetchTx = async () => {
    setLoading(true);
    const res = await apiFetch<{ docs: Tx[]; pagination?: any }>(
      "/api/transactions?page=1&limit=20"
    );
    if (res.success && res.data) setDocs(res.data.docs ?? []);
    else if (res.statusCode === 401) logout();
    else toast.error(res.message);
    setLoading(false);
  };

  useEffect(() => {
    fetchTx();
  }, []);

  const createTx = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<Tx>("/api/transactions", {
      method: "POST",
      body: JSON.stringify({ amount: Number(amount), description: desc }),
    });
    if (res.success && res.data) {
      toast.success(res.message);
      setAmount("");
      setDesc("");
      fetchTx();
    } else toast.error(res.message);
  };

  const deleteTx = async (id: string) => {
    if (!confirm("Delete this transaction?")) return;
    const res = await apiFetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.success) {
      toast.success(res.message);
      setDocs((s) => s.filter((t) => t._id !== id));
    } else toast.error(res.message);
  };

  if (loading) return <div className="center">Loading...</div>;

  return (
    <div className="container">
      <div className="header">
        <h2>Transactions</h2>
        <div>Welcome, {user?.name ?? user?.email}</div>
      </div>

      <form onSubmit={createTx} className="form-inline">
        <input
          required
          placeholder="Amount"
          value={amount}
          onChange={(e) =>
            setAmount(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
        <input
          placeholder="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <button className="btn">Add</button>
      </form>

      <ul className="list">
        {docs.map((t) => (
          <li key={t._id} className="list-item">
            <div>
              <div>
                <strong>{t.type}</strong> — {t.amount}
              </div>
              <div className="muted">{t.description}</div>
            </div>
            <div>
              <button className="btn small" onClick={() => deleteTx(t._id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
        {docs.length === 0 ? (
          <li className="muted">No transactions yet.</li>
        ) : null}
      </ul>
    </div>
  );
}
