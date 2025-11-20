"use client";
import axios from "axios";
import { encrypt, decrypt } from "../../utils/encdec";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { makeClientRequest } from "@/utils/secureApiCall";
import { useEffect, useState } from "react";

export default function Like({isLiked, songId}) {
  const router = useRouter();
  const  [like,setLike] = useState(isLiked);

  const handleLike = async () => {
    try {  

    const decryptedRes = await makeClientRequest("http://localhost:3000/v1/api/user/like", "post", {song_id : songId},true); 
    //   const decryptedRes = decrypt(res.data);
      console.log("Logout response:", decryptedRes.code);

      if (decryptedRes.code == 1) {

        
        toast(decryptedRes.messages, {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
        like === 0 ? setLike(1) : setLike(0);

      } else {
        toast(decryptedRes.messages || "Logout failed!", {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
      }
    } catch (err) {
      console.error("Logout error:", err);
      toast("Liked failed!", {
        autoClose: 1500,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
    }
  };

  return (
    <button
      onClick={handleLike}
      className="text-gray-100 font-medium px-4 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 transition-colors duration-300"
    >
      {like === 1 ? "👎"  : "👍"}
    </button>
  );
}
