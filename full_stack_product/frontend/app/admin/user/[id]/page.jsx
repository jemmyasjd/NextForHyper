"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";
import Link from "next/link";

export default function EditUser() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    name: "",
    email: "",
    bio: "",
    gender: "",
  });

  const userSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    bio: Yup.string(),
    gender: Yup.string()
      .oneOf(["Male", "Female"], "Invalid gender")
      .required("Gender is required"),
  });

  useEffect(() => {
    if (!id) {
      toast("No user ID provided", {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
      router.push("/admin/users");
      return;
    }

    const fetchUser = async () => {
      setLoading(true);
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];
        const encryptedData = encrypt({ user_id: id });

        const res = await axios.post(
          "http://localhost:3000/v1/api/admin/get",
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

        const decryptedData = decrypt(res.data);
        const user = decryptedData.data?.user;

        if (user) {
          setInitialValues({
            name: user.name || "",
            email: user.email || "",
            bio: user.bio || "",
            gender: user.gender || "",
          });
        } else {
          throw new Error("User not found");
        }
      } catch (err) {
        console.error("Error fetching user:", err);
        toast("Failed to fetch user data", {
          autoClose: 2000,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
        router.push("/admin/users");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id, router]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const data = {
      user_id: id,
      name: values.name,
      email: values.email,
      bio: values.bio,
      gender: values.gender,
    };

    const encryptedData = encrypt(data);

    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];
      const response = await axios.post(
        "http://localhost:3000/v1/api/admin/update",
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

      const decryptedRes = decrypt(response.data);

      if (decryptedRes.code === "1") {
        toast("User updated successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        setTimeout(() => {
          router.push("/admin");
        }, 2000);
      } else {
        throw new Error(decryptedRes.messages || "Failed to update user");
      }
    } catch (err) {
      console.error("Error updating user:", err);
      toast(err.message || "Failed to update user", {
        autoClose: 2000,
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center py-12 px-4">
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
      {loading && (
        <div className="fixed inset-0 bg-gray-900/80 flex items-center justify-center z-50">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-300"></div>
        </div>
      )}
      <div className="max-w-2xl w-full bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <h2 className="text-3xl font-bold text-amber-300 mb-6 text-center">
          Edit User
        </h2>
        <Link
            href="/admin"
            className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
          >
            &larr; Back to Users
        </Link>
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={userSchema}
          onSubmit={handleSubmit}
        >
          {({ isValid }) => (
            <Form className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="name" className="block text-gray-100 font-medium">
                  Name
                </label>
                <Field
                  id="name"
                  name="name"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter user name"
                />
                <ErrorMessage
                  name="name"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="block text-gray-100 font-medium">
                  Email
                </label>
                <Field
                  id="email"
                  name="email"
                  type="email"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter user email"
                />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="bio" className="block text-gray-100 font-medium">
                  Bio
                </label>
                <Field
                  id="bio"
                  name="bio"
                  as="textarea"
                  rows="4"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300 resize-y"
                  placeholder="Tell us about the user"
                />
                <ErrorMessage
                  name="bio"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="gender" className="block text-gray-100 font-medium">
                  Gender
                </label>
                <Field
                  id="gender"
                  name="gender"
                  as="select"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </Field>
                <ErrorMessage
                  name="gender"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Update user"
              >
                {loading ? "Submitting..." : "Update User"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}