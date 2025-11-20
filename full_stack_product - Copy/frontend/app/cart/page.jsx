"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RemoveItem from "./RemoveItem";
import IncreaseQuantity from "./IncreaseQuantity";
import DecreaseQuantity from "./DecreaseQuantity";

export default function Cart() {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await axios.post(
        "http://localhost:3000/v1/api/user/getcart",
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
        throw new Error(decryptedData.messages || "Failed to fetch cart");
      }

      setCart(decryptedData.data);
    } catch (err) {
      setError(err.message || "Error fetching cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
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
      <div className="max-w-4xl mx-auto bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <Link
          href="/products"
          className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
        >
          ← Back to Products
        </Link>
        <h1 className="text-3xl font-bold text-amber-300 mb-6">Your Cart</h1>
        {cart.items.length === 0 ? (
          <p className="text-gray-400 text-lg">Your cart is empty.</p>
        ) : (
          <>
            <div className="space-y-6">
              {cart.items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center gap-4 bg-gray-900/50 p-4 rounded-lg border border-emerald-900"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-amber-300">{item.name}</h2>
                    <p className="text-amber-200">${item.price}</p>
                    <p className="text-gray-400">Quantity: {item.quantity}</p>
                    <p className="text-amber-200 font-medium">Total: ${item.total}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <IncreaseQuantity
                        productId={item.product_id}
                        currentQuantity={item.quantity}
                        onUpdate={fetchCart}
                      />
                      <DecreaseQuantity
                        productId={item.product_id}
                        currentQuantity={item.quantity}
                        onUpdate={fetchCart}
                      />
                    </div>
                    <RemoveItem productId={item.product_id} onUpdate={fetchCart} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-emerald-900 pt-4 flex items-center justify-between">
              <p className="text-2xl font-bold text-amber-300">
                Total: ${cart.total.toFixed(2)}
              </p>
              <Link
                href="/checkout"
                className="bg-amber-400 text-gray-900 px-6 py-2 rounded-lg font-semibold hover:bg-amber-300 transition"
              >
                Go to Checkout
              </Link>
            </div>

          </>
        )}
      </div>
    </main>
  );
}