"use client";

import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import { useState } from "react";

export default function RemoveItem({ productId, onUpdate }) {
  const [loading, setLoading] = useState(false);

  const handleRemove = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const encryptedData = encrypt({ product_id: productId });

      const res = await axios.post(
        "http://localhost:3000/v1/api/user/removeitem",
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
        toast("Item removed from cart successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
        setTimeout(() => {
          onUpdate();

        },2000)

      } else {
        toast(decryptedRes.messages || "Failed to remove item!", {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
      }
    } catch (err) {
      console.error("Remove item error:", err);
      toast("Failed to remove item!", {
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
    <>
    <ToastContainer />
    <button
      onClick={handleRemove}
      disabled={loading}
      className="text-gray-100 font-medium px-4 py-2 rounded-lg bg-rose-900 hover:bg-rose-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Removing..." : "Remove"}
    </button>
    </>
  );
}