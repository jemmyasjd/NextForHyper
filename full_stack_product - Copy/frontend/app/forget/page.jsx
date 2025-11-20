"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { encrypt, decrypt } from "@/utils/encdec";
import Link from "next/link";

export default function ForgotPassword() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const forgetSchema = Yup.object().shape({
        email: Yup.string().email("Invalid email").required("Email is required"),
    });

    const handleSubmit = async (values, { resetForm }) => {
        setLoading(true);
        const encryptedData = encrypt({ email: values.email });

        try {
            const res = await axios.post(
                "http://localhost:3000/v1/api/blog/forget",
                encryptedData,
                {
                    headers: {
                        "Accept-Language": "en",
                        "Content-Type": "text/plain",
                        "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
                    },
                }
            );

            const decryptedRes = decrypt(res.data);
            console.log(decryptedRes);
            // alert(decryptedRes.messages)

            toast(decryptedRes.messages, {
                autoClose: 2000,
                type: "success",
                position: "top-center",
                pauseOnHover: false,
                className: "bg-emerald-900 text-amber-300",
                bodyClassName: "text-amber-300",
            });

            resetForm();
        } catch (err) {
            console.error("Error during password reset:", err);
            toast("Reset request failed", {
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
                <h2 className="text-3xl font-bold text-amber-300 mb-6 text-center">
                    Forgot Password
                </h2>
                <Formik
                    initialValues={{ email: "" }}
                    validationSchema={forgetSchema}
                    onSubmit={handleSubmit}
                >
                    {({ isValid }) => (
                        <Form className="space-y-6">
                            <div className="space-y-2">
                                <label htmlFor="email" className="block text-gray-100 font-medium">
                                    Registered Email
                                </label>
                                <Field
                                    id="email"
                                    name="email"
                                    type="email"
                                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                                    placeholder="Enter your registered email"
                                />
                                <ErrorMessage
                                    name="email"
                                    component="div"
                                    className="text-rose-200 text-sm mt-1"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !isValid}
                                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                aria-label="Submit reset request"
                            >
                                {loading ? "Processing..." : "Send Reset Link"}
                            </button>

                            <Link
                                href="/login"
                                className="text-gray-100 text-sm text-center block mt-4 hover:text-amber-300 transition-colors duration-300"
                            >
                                Back to Login
                            </Link>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}