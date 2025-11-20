"use client";

import { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { makeClientRequest } from "@/utils/secureApiCall";

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await makeClientRequest(
        "http://localhost:3000/v1/api/admin/get",
        "POST",
        "",
        true,
        { toast }
      );

      if (response.code !== "1") {
        throw new Error(response.messages || "Failed to fetch users");
      }

      setUsers(response.data.users || []);
    } catch (err) {
      setError(err.message || "Error fetching users");
    } finally {
      setLoading(false);
    }
  };

  const blockUser = async (userId, isActive) => {
    try {
      const response = await makeClientRequest(
        "http://localhost:3000/v1/api/admin/block",
        "POST",
        { user_id: userId },
        true,
        { toast }
      );

      if (response.code === "1") {
        toast(response.messages || `User ${isActive ? "blocked" : "unblocked"} successfully!`, {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        
        setTimeout(async ()=>{
          await fetchUsers();
        }, 1500);


      } else {
        throw new Error(response.messages || `Failed to ${isActive ? "block" : "unblock"} user`);
      }
    } catch (err) {
      toast(err.message || `Error ${isActive ? "blocking" : "unblocking"} user`, {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
    }
  };

  const deleteUser = async (userId, isDeleted) => {
    try {
      const response = await makeClientRequest(
        "http://localhost:3000/v1/api/admin/delete",
        "POST",
        { user_id: userId },
        true,
        { toast }
      );

      if (response.code === "1") {
        toast(response.messages || `User ${isDeleted ? "undeleted" : "deleted"} successfully!`, {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        setTimeout(async ()=>{
          await fetchUsers();
        }, 1500);

      } else {
        throw new Error(response.messages || `Failed to ${isDeleted ? "undelete" : "delete"} user`);
      }
    } catch (err) {
      toast(err.message || `Error ${isDeleted ? "undeleting" : "deleting"} user`, {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
    }
  };

  useEffect(() => {
    fetchUsers();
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
                  <th className="p-4 text-amber-300 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="bg-gray-900/30 hover:bg-gray-900/50 transition-colors border-b border-emerald-900/50"
                  >
                    <td className="p-4 text-amber-200">{user.id}</td>
                    <td className="p-4 text-amber-200">{user.name || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.email || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.gender || "N/A"}</td>
                    <td className="p-4 text-amber-200">{user.role}</td>
                    <td className="p-4 text-amber-200">
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            blockUser(user.id, user.is_active);
                          }}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                            user.is_active === 1
                              ? "bg-rose-900 text-amber-300 hover:bg-rose-800"
                              : "bg-emerald-900 text-amber-300 hover:bg-emerald-800"
                          }`}
                        >
                          {user.is_active === 1 ? "Block" : "Unblock"}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteUser(user.id, user.is_deleted);
                          }}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                            user.is_deleted === 0
                              ? "bg-rose-900 text-amber-300 hover:bg-rose-800"
                              : "bg-emerald-900 text-amber-300 hover:bg-emerald-800"
                          }`}
                        >
                          {user.is_deleted === 0 ? "Delete" : "Undelete"}
                        </button>
                      </div>
                    </td>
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