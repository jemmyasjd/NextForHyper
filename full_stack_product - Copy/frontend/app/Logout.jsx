"use client";
import axios from "axios";
import { encrypt, decrypt } from "../utils/encdec";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function Logout() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const encryptedData = encrypt({}  ); 

      const res = await axios.post(
        "http://localhost:3000/v1/api/user/logout",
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
      console.log("Logout response:", decryptedRes.code);

      if (decryptedRes.code == 1) {
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie = "verified=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

        localStorage.removeItem("user");
        
        toast("Logged out successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
        router.refresh();
;
;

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
      toast("Logout failed!", {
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
      onClick={handleLogout}
      className="text-gray-100 font-medium px-4 py-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 transition-colors duration-300"
    >
      Logout
    </button>
  );
}
