"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function OrderDetails() {
  const { id } = useParams();
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await axios.post(
        "http://localhost:3000/v1/api/admin/orderdetail",
        encrypt({ order_id: id }),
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
        throw new Error(decryptedData.messages || "Failed to fetch order details");
      }

      setOrderData(decryptedData.data);
    } catch (err) {
      setError(err.message || "Error fetching order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrderDetails();
    } else {
      setError("No order ID provided");
      setLoading(false);
    }
  }, [id]);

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

  const { order, items } = orderData;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-4">
     Mysql Query Error near Rural Eventid: Unexpected token 'Rural' at position 0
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
      <div className="max-w-4xl mx-auto bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <Link
          href="/admin/orders"
          className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
        >
          ← Back to Orders
        </Link>
        <h1 className="text-3xl font-bold text-amber-300 mb-6">Order Details #{order.o_no}</h1>
        <div className="space-y-6">
          <div className="bg-gray-900/50 p-4 rounded-lg border border-emerald-900">
            <h2 className="text-xl font-semibold text-amber-300 mb-2">Order Summary</h2>
            <p className="text-gray-400">Date: {new Date(order.o_date).toLocaleDateString()}</p>
            <p className="text-amber-200">Total: ${parseFloat(order.total_price).toFixed(2)}</p>
            <p className="text-gray-400">Payment Type: {order.pay_type || "Unknown"}</p>
            <p className="text-gray-400">
              Payment Status:{" "}
              <span
                className={
                  order.pay_status === "paid"
                    ? "text-green-300"
                    : order.pay_status === "pending"
                    ? "text-yellow-300"
                    : order.pay_status === "failed"
                    ? "text-red-300"
                    : "text-gray-400"
                }
              >
                {order.pay_status
                  ? order.pay_status.charAt(0).toUpperCase() + order.pay_status.slice(1)
                  : "Unknown"}
              </span>
            </p>
            <p className="text-gray-400">
              Status:{" "}
              <span
                className={
                  order.o_status === "delivered"
                    ? "text-green-300"
                    : order.o_status === "pending"
                    ? "text-yellow-300"
                    : order.o_status === "cancelled"
                    ? "text-red-300"
                    : "text-gray-400"
                }
              >
                {order.o_status
                  ? order.o_status.charAt(0).toUpperCase() + order.o_status.slice(1)
                  : "Unknown"}
              </span>
            </p>
            {order.track_no && <p className="text-gray-400">Tracking: {order.track_no}</p>}
            <p className="text-gray-400">Delivery Charge: ${parseFloat(order.del_charge).toFixed(2)}</p>
          </div>

          <div className="bg-gray-900/50 p-4 rounded-lg border border-emerald-900">
            <h2 className="text-xl font-semibold text-amber-300 mb-2">Order Items</h2>
            {items.length === 0 ? (
              <p className="text-gray-400">No items found.</p>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-gray-900/30 p-4 rounded-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-amber-300">{item.name}</h3>
                      <p className="text-amber-200">Price: ${parseFloat(item.price).toFixed(2)}</p>
                      <p className="text-gray-400">Quantity: {item.quantity}</p>
                      <p className="text-amber-200 font-medium">
                        Total: ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}