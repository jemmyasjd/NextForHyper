"use client";

import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast } from "react-toastify";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteProduct({ productId }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

  const handleDeleteProduct = async () => {
    setLoading(true);
    try {
      

      const encryptedData = encrypt({ product_id: productId });

      const res = await axios.post(
        "http://localhost:3000/v1/api/product/delete",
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
        toast("Product deleted successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
          onClose: () => {
            router.refresh();
          },
        });
      } else {
        toast(decryptedRes.messages || "Failed to delete product!", {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
      }
    } catch (err) {
      console.error("Delete product error:", err);
      toast("Failed to delete product!", {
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

  const role = document.cookie
    .split("; ")
    .find((row) => row.startsWith("role="))
    ?.split("=")[1];

  return (
    <button
      onClick={handleDeleteProduct}
      disabled={loading || role !== "admin"}
      className="text-rose-200 hover:text-rose-300 font-medium px-4 py-2 rounded-lg bg-red-700/50 hover:bg-red-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}