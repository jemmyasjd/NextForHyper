"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";

export default function CreateBlog() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const blogSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    content: Yup.string().required("Content is required"),
    tags: Yup.string().required("Tags are required"),
  });

  const handleSubmit = async (values, { resetForm }) => {
    setLoading(true);
    const encryptedData = encrypt(values);

    try {
      const response = await axios.post(
        "http://localhost:3000/v1/api/blog/create",
        encryptedData,
        {
          headers: {
            "Accept-Language": "en",
            "Content-Type": "text/plain",
          },
        }
      );

      const decryptedRes = decrypt(response.data);

      toast("Blog created successfully!", {
        autoClose: 1500,
        type: "success",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-emerald-900 text-amber-300",
        bodyClassName: "text-amber-300",
      });

      setTimeout(() => {
        router.push("/blogs");
      }, 1000);

      resetForm();
    } catch (err) {
      console.error("Error creating blog:", err);
      toast("Failed to create blog", {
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
          Create a New Blog
        </h2>
        <Formik
          initialValues={{ title: "", content: "", tags: "" }}
          validationSchema={blogSchema}
          onSubmit={handleSubmit}
        >
          {({ isValid }) => (
            <Form className="space-y-6">
              <div className="space-y-2">
                <label
                  htmlFor="title"
                  className="block text-gray-100 font-medium"
                >
                  Title
                </label>
                <Field
                  id="title"
                  name="title"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter blog title"
                />
                <ErrorMessage
                  name="title"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="content"
                  className="block text-gray-100 font-medium"
                >
                  Content
                </label>
                <Field
                  id="content"
                  name="content"
                  as="textarea"
                  rows="6"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300 resize-y"
                  placeholder="Write your blog content"
                />
                <ErrorMessage
                  name="content"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="tags"
                  className="block text-gray-100 font-medium"
                >
                  Tags
                </label>
                <Field
                  id="tags"
                  name="tags"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="e.g., tech, lifestyle"
                />
                <ErrorMessage
                  name="tags"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Create blog post"
              >
                {loading ? "Submitting..." : "Create Blog"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}