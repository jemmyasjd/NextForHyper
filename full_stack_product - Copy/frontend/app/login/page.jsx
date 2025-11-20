"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { encrypt, decrypt } from "@/utils/encdec";

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const loginSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string().required("Password is required"),
    login_type: Yup.string()
      .required("Login type is required")
      .oneOf(["simple", "facebook", "google", "apple"], "Invalid login type"),
  });

  const handleSubmit = async (values, { resetForm }) => {
    setLoading(true);
    const encryptedData = encrypt({
      ...values,
      login_type: "simple",
      loginid: values.email,
    });

    try {
      const res = await axios.post(
        "http://localhost:3000/v1/api/user/login",
        encryptedData,
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
            "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
          },
        }
      );

      const decryptedData = decrypt(res.data);

      if (decryptedData.code === "1") {
        toast("Login successful!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
      
        localStorage.setItem("user", JSON.stringify(decryptedData.data));
        document.cookie = `token=${decryptedData.data.token}; path=/`;
        document.cookie = `role=${decryptedData.data.role}; path=/;`
        document.cookie = `verified=${decryptedData.data.is_verified}; path=/;`
      
        setTimeout(() => {
          if(decryptedData.data.is_verified === 0 && decryptedData.data.role !== "admin" ) {
            router.push("/verify");
          }else{
            const destination = decryptedData.data.role === "admin" ? "/admin" : "/products";
            router.push(destination);
          }
        }, 1000);
        resetForm();
      }
       else {
        toast(decryptedData.messages, {
          autoClose: 1500,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });
      }
    } catch (err) {
      console.error("Error during login:", err);
      toast(err.message || "Login failed", {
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
      <ToastContainer />
      {loading && (
        <div className="fixed inset-0 bg-gray-900/80 flex items-center justify-center z-50">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-300"></div>
        </div>
      )}
      <div className="max-w-2xl w-full bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
        <h2 className="text-3xl font-bold text-amber-300 mb-6 text-center">Login</h2>
        <Formik
          initialValues={{ email: "", password: "", login_type: "simple" }}
          validationSchema={loginSchema}
          onSubmit={handleSubmit}
        >
          {({ isValid }) => (
            <Form className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-gray-100 font-medium">
                  Email
                </label>
                <Field
                  id="email"
                  name="email"
                  type="email"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none"
                  placeholder="Enter email"
                />
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="block text-gray-100 font-medium">
                  Password
                </label>
                <Field
                  id="password"
                  name="password"
                  type="password"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none"
                  placeholder="Enter password"
                />
                <ErrorMessage
                  name="password"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="login_type" className="block text-gray-100 font-medium">
                  Login Type
                </label>
                <Field
                  as="select"
                  id="login_type"
                  name="login_type"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none"
                >
                  <option value="simple">Simple</option>
                  <option value="facebook">Facebook</option>
                  <option value="google">Google</option>
                  <option value="apple">Apple</option>
                </Field>
                <ErrorMessage
                  name="login_type"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Submitting..." : "Login"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
