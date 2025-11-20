"use client";
import axios from "axios";
import { encrypt, decrypt } from "../../utils/encdec";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function DeleteBlog({ id }) {
  const router = useRouter();

  const handleDelete = async (id) => {
    try {
      const data = { blog_id: id };
      const encryptedData = encrypt(data);

      const response = await axios.post(
        "http://localhost:3000/v1/api/blog/delete",
        encryptedData,
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
          },
        }
      );

      toast("Blog deleted successfully!", {
        autoClose: 1500,
        type: "success",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-emerald-900 text-amber-300",
        bodyClassName: "text-amber-300",
      });

      setTimeout(() => {
        router.refresh();
      }, 2000);

      const decryptedRes = decrypt(response.data);
      console.log("Decrypted Response:", decryptedRes);
    } catch (error) {
      toast("Failed to delete blog!", {
        autoClose: 1500,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
      console.error("Error deleting blog:", error);
    }
  };

  return (
    <button
      onClick={() => handleDelete(id)}
      className="text-gray-100 font-medium px-4 py-2 rounded-lg bg-rose-900 hover:bg-rose-800 transition-colors duration-300"
    >
      Delete
    </button>
  );
}