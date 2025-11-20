"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await axios.post(
        "http://localhost:3000/v1/api/admin/getorder",
        encrypt({}),
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
            "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
            "token": token,
          },
        }
      );

      const decryptedData = decrypt(res.data);

      if (decryptedData.code !== "1") {
        throw new Error(decryptedData.messages || "Failed to fetch orders");
      }

      setOrders(decryptedData.data.orders);
    } catch (err) {
      setError(err.message || "Error fetching orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await axios.post(
        "http://localhost:3000/v1/api/admin/updateorder",
        encrypt({ order_id: orderId, o_status: newStatus }),
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
            "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
            "token": token,
          },
        }
      );

      const decryptedData = decrypt(res.data);

      if (decryptedData.code !== "1") {
        throw new Error(decryptedData.messages || "Failed to update order status");
      }

      toast("Order status updated successfully!", {
        autoClose: 1500,
        type: "success",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-emerald-900 text-amber-300",
        bodyClassName: "text-amber-300",
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId ? { ...order, o_status: newStatus } : order
        )
      );
    } catch (err) {
      toast(err.message || "Error updating order status", {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
    }
  };
  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-300"></div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center">
        <p className="text-rose-300 text-lg font-medium">{error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-4">
      <ToastContainer
        position="top-center"
        autoClose={1500}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover={false}
        theme="dark"
      />
      <div className="max-w-6xl mx-auto bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <Link
          href="/admin"
          className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
        >
          ← Back to Admin Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-amber-300 mb-6">Manage Orders</h1>
        {orders.length === 0 ? (
          <p className="text-gray-400 text-lg">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900/50 border-b border-emerald-900">
                  <th className="p-4 text-amber-300 font-semibold">Order #</th>
                  <th className="p-4 text-amber-300 font-semibold">User Name</th>
                  <th className="p-4 text-amber-300 font-semibold">Email</th>
                  <th className="p-4 text-amber-300 font-semibold">Total</th>
                  <th className="p-4 text-amber-300 font-semibold">Status</th>
                  <th className="p-4 text-amber-300 font-semibold">Date</th>
                  <th className="p-4 text-amber-300 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="bg-gray-900/30 hover:bg-gray-900/50 transition-colors border-b border-emerald-900/50"
                  >
                    <td className="p-4 text-amber-200">{order.o_no}</td>
                    <td className="p-4 text-amber-200">{order.name || "N/A"}</td>
                    <td className="p-4 text-amber-200">{order.email || "N/A"}</td>
                    <td className="p-4 text-amber-200">${parseFloat(order.total_price).toFixed(2)}</td>
                    <td className="p-4 text-amber-200">
                      <select
                        value={order.o_status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="bg-gray-900 text-amber-200 border border-emerald-900 rounded px-2 py-1 focus:ring-2 focus:ring-amber-300 focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="p-4 text-amber-200">
                      {new Date(order.o_date).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`}
                        className="text-amber-300 hover:text-amber-200 font-medium"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}