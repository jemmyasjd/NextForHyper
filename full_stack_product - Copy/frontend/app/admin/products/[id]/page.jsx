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

export default function EditProduct() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [initialValues, setInitialValues] = useState({
    name: "",
    image: "",
    description: "",
    price: "",
    category: "",
  });

  const productSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    image: Yup.string().url("Invalid URL").required("Image URL is required"),
    description: Yup.string().required("Description is required"),
    price: Yup.number()
      .typeError("Price must be a number")
      .positive("Price must be positive")
      .required("Price is required"),
    category: Yup.string()
      .required("Category is required")
      .test("is-valid-category", "Invalid category", (value) =>
        categories.some((cat) => cat.id === parseInt(value))
      ),
  });

  useEffect(() => {
    if (!id) {
      toast("No product ID provided", {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
      router.push("/admin/products");
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];
        const encryptedData = encrypt({ product_id: id });

        const res = await axios.post(
          "http://localhost:3000/v1/api/product/",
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
        const product = decryptedData.data?.products?.[0];

        if (product) {
          setInitialValues({
            name: product.name || "",
            image: product.image || "",
            description: product.description || "",
            price: product.price || "",
            category: product.category || "",
          });
        } else {
          throw new Error("Product not found");
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        toast("Failed to fetch product data", {
          autoClose: 2000,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
        router.push("/admin/products");
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];

        const res = await axios.post(
          "http://localhost:3000/v1/api/user/category",
          "",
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

        if (decryptedData.code !== "1") {
          throw new Error(decryptedData.messages || "Failed to fetch categories");
        }

        setCategories(decryptedData.data?.categories || []);
      } catch (err) {
        console.error("Error fetching categories:", err);
        toast("Failed to fetch categories", {
          autoClose: 2000,
          type: "error",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-rose-900 text-gray-100",
          bodyClassName: "text-gray-100",
        });
      }
    };

    fetchProduct();
    fetchCategories();
  }, [id, router]);

  const handleSubmit = async (values) => {
    setLoading(true);
    const data = {
      product_id: id,
      name: values.name,
      image: values.image,
      description: values.description,
      price: values.price,
      category: parseInt(values.category), // Convert to number for API
    };

    const encryptedData = encrypt(data);

    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];
      const response = await axios.post(
        "http://localhost:3000/v1/api/product/update",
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
        toast("Product updated successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        setTimeout(() => {
          router.push("/admin/products");
        }, 2000);
      } else {
        throw new Error(decryptedRes.messages || "Failed to update product");
      }
    } catch (err) {
      console.error("Error updating product:", err);
      toast(err.message || "Failed to update product", {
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
          Edit Product
        </h2>
        <Link
            href="/admin/products"
            className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
          >
            &larr; Back to Products
        </Link>
        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={productSchema}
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
                  placeholder="Enter product name"
                />
                <ErrorMessage
                  name="name"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="image" className="block text-gray-100 font-medium">
                  Image URL
                </label>
                <Field
                  id="image"
                  name="image"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter image URL"
                />
                <ErrorMessage
                  name="image"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="block text-gray-100 font-medium">
                  Description
                </label>
                <Field
                  id="description"
                  name="description"
                  as="textarea"
                  rows="4"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300 resize-y"
                  placeholder="Enter product description"
                />
                <ErrorMessage
                  name="description"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="price" className="block text-gray-100 font-medium">
                  Price
                </label>
                <Field
                  id="price"
                  name="price"
                  type="number"
                  step="0.01"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter product price"
                />
                <ErrorMessage
                  name="price"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="category" className="block text-gray-100 font-medium">
                  Category
                </label>
                <Field
                  id="category"
                  name="category"
                  as="select"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Field>
                <ErrorMessage
                  name="category"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Update product"
              >
                {loading ? "Submitting..." : "Update Product"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}