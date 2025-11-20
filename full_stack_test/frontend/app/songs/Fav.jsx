"use client";
import axios from "axios";
import { encrypt, decrypt } from "../../utils/encdec";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { makeClientRequest } from "@/utils/secureApiCall";
import { useEffect, useState } from "react";

export default function Fav({isFav, songId}) {
  const router = useRouter();
  const [fav,setFav] = useState(isFav);
  console.log(fav);

  const handleFav = async () => {
    try {  
    
    const decryptedRes = await makeClientRequest("http://localhost:3000/v1/api/user/fav", "post", {song_id : songId},true); 
    //   const decryptedRes = decrypt(res.data);
      console.log(decryptedRes.code);

      if (decryptedRes.code == 1) {

        
        toast(decryptedRes.messages, {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
  
        fav === 1 ? setFav(0) : setFav(1);
        router.refresh();

      } else {
        toast(decryptedRes.messages, {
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
      onClick={handleFav}
      className="text-gray-100 font-medium px-4 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 transition-colors duration-300"
    >
      {fav === 1 ? "❤︎"  : "♡"}
    </button>
  );
}
