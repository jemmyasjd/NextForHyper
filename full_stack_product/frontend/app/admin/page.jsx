"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { encrypt, decrypt } from "@/utils/encdec";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();
 
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      const res = await axios.post(
        "http://localhost:3000/v1/api/admin/get",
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
        throw new Error(decryptedData.messages || "Failed to fetch users");
      }

      setUsers(decryptedData.data.users || []);
    } catch (err) {
      setError(err.message || "Error fetching users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    router.refresh();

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
      <div className="max-w-6xl mx-auto bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <h1 className="text-3xl font-bold text-amber-300 mb-6">User List</h1>
        {users.length === 0 ? (
          <p className="text-gray-400 text-lg">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-900/50 border-b border-emerald-900">
                  <th className="p-4 text-amber-300 font-semibold">ID</th>
                  <th className="p-4 text-amber-300 font-semibold">Name</th>
                  <th className="p-4 text-amber-300 font-semibold">Email</th>
                  <th className="p-4 text-amber-300 font-semibold">Gender</th>
                  <th className="p-4 text-amber-300 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody>
                

                {users.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => router.push(`/admin/user/${user.id}`)}
                    className="bg-gray-900/30 hover:bg-gray-900/50 transition-colors border-b border-emerald-900/50"
                  >
                    <td className="p-4 text-amber-200">{user.id}</td>
                    <td className="p-4 text-amber-200">{user.name || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.email || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.gender || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.role}</td>
                  </tr>
              
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}