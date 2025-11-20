"use client";

import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddToCart({ productId, is_added }) {
  const [loading, setLoading] = useState(false);
    const router = useRouter();

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const encryptedData = encrypt({ product_id: productId, quantity: 1 });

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
        toast("Product added to cart successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
          onClose : () => {
            router.refresh();
          }
        });
        setTimeout(() => {
          router.push("/products");
        },2000)
      } else {
        toast(decryptedRes.messages || "Failed to add product to cart!", {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
        
      }
    } catch (err) {
      console.error("Add to cart error:", err);
      toast("Failed to add product to cart!", {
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

  const role = document.cookie.split("; ").find((row) => row.startsWith("role="))?.split("=")[1];

  return (
    <>
    <ToastContainer />
    <button
      onClick={handleAddToCart}
      disabled={loading || is_added || role === "admin"}
      className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Adding..." : "Add to Cart"}
    </button>
    </>
  );
}