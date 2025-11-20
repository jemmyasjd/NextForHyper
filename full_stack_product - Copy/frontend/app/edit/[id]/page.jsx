"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";

export default function EditBlog() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    title: "",
    content: "",
    tags: "",
  });

  const blogSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    content: Yup.string().required("Content is required"),
    tags: Yup.string().required("Tags are required"),
  });

  const token = document.cookie
  .split('; ')
  .find(row => row.startsWith('token='))
  ?.split('=')[1];

  useEffect(() => {
    const fetchBlog = async () => {
      setLoading(true);
      try {
      
        
        const encryptedData = encrypt({ blog_id: id });

        const res = await axios.post(
          "http://localhost:3000/v1/api/blog/list",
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

        const encryptedRes = res.data;
        const decryptedData = decrypt(encryptedRes);
        const blog = decryptedData.data?.blog[0];

        if (blog) {
          setInitialValues({
            title: blog.title || "",
            content: blog.content || "",
            tags: blog.tags || "",
          });
        } else {
          throw new Error("Blog not found");
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
        toast("Failed to fetch blog data", {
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

    fetchBlog();
  }, [id]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const data = {
      title: values.title,
      content: values.content,
      tags: values.tags,
      blog_id: id,
    };

    const encryptedData = encrypt(data);

    try {
      const response = await axios.post(
        "http://localhost:3000/v1/api/blog/update",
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

      toast("Blog updated successfully!", {
        autoClose: 1500,
        type: "success",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-emerald-900 text-amber-300",
        bodyClassName: "text-amber-300",
      });

      setTimeout(() => {
        router.push("/blogs");
      }, 2000);

    } catch (err) {
      console.error("Error updating blog:", err);
      toast("Failed to update blog", {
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
          Edit Blog
        </h2>
        <Formik
          enableReinitialize
          initialValues={initialValues}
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
                aria-label="Update blog post"
              >
                {loading ? "Submitting..." : "Update Blog"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
