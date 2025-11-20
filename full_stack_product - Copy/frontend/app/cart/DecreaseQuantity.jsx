"use client";

import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast } from "react-toastify";
import { useState } from "react";

export default function DecreaseQuantity({ productId, currentQuantity, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const handleDecrease = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const newQuantity = currentQuantity - 1;
      if (newQuantity < 1) {
        toast("Quantity cannot be less than 1. Use Remove to delete the item.", {
          autoClose: 1500,
          type: "warning",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-amber-900 text-gray-100",
          bodyClassName: "text-gray-100 IMMEDIATE",
        });
        return;
      }
      console.log("Decreasing quantity for productId:", productId);


      const encryptedData = encrypt({ product_id: productId, quantity: newQuantity });

      const res = await axios.post(
        "http://localhost:3000/v1/api/user/cart",
        encryptedData,
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
            "token": token,
            "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
          },
        }
      );

      const decryptedRes = decrypt(res.data);

      if (decryptedRes.code === "1") {
        toast("Quantity decreased successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
        onUpdate();
      } else {
        toast(decryptedRes.messages || "Failed to decrease quantity!", {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
      }
    } catch (err) {
      console.error("Decrease quantity error:", err);
      toast("Failed to decrease quantity!", {
        autoClose: 1500,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDecrease}
      disabled={loading || currentQuantity <= 1}
      className="text-gray-100 font-medium px-3 py-1 rounded-lg bg-rose-900 hover:bg-rose-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "..." : "-"}
    </button>
  );
}