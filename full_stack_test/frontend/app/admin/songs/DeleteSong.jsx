"use client";

import { toast } from "react-toastify";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { makeClientRequest } from "@/utils/secureApiCall";

export default function DeleteSong({ songId,isDeleted }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [del,setDelete] = useState(isDeleted);

  const handleDelete = async () => {
    setLoading(true);
    try {
      
        const decryptedRes = await makeClientRequest("http://localhost:3000/v1/api/admin/delete" , "post",{song_id : songId},true);
      if (decryptedRes.code === "1") {
        toast(decryptedRes.messages, {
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
        del === 1 ? setDelete(0) : setDelete(1);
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
      console.error("Delete Song error:", err);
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
  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-rose-200 hover:text-rose-300 font-medium px-4 py-2 rounded-lg bg-red-700/70 hover:bg-red-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? "Deleting..." : del === 1 ? "Undelete" : "Delete"}
    </button>
  );
}