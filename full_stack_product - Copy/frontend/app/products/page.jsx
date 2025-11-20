"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";
import { useRouter } from "next/navigation";
import ReactPaginate from "react-paginate";
import { makeClientRequest } from "@/utils/secureApiCall";


export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [page, setPage] = useState(0);
  const perPage = 2 ;


  const filterSchema = Yup.object().shape({
    search: Yup.string(),
    category: Yup.string(),
    price_start: Yup.number()
      .min(0, "Price must be positive")
      .nullable()
      .transform((value, originalValue) => (originalValue === "" ? null : value)),
    price_end: Yup.number()
      .min(0, "Price must be positive")
      .nullable()
      .transform((value, originalValue) => (originalValue === "" ? null : value))
      .test(
        "price-end-greater",
        "Maximum price must be greater than or equal to minimum price",
        function (value) {
          const { price_start } = this.parent;
          if (price_start && value) {
            return value >= price_start;
          }
          return true;
        }
      ),
  });

  const initialValues = {
    search: "",
    category: "",
    price_start: "",
    price_end: "",
  };

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        // const token = document.cookie
        //   .split("; ")
        //   .find((row) => row.startsWith("token="))
        //   ?.split("=")[1];

        // if (!token) {
        //   throw new Error("Authentication token not found");
        // }

        // const res = await axios.post(
        //   "http://localhost:3000/v1/api/user/category",
        //   "",
        //   {
        //     headers: {
        //       "Accept-Language": "en",
        //       "Content-Type": "text/plain",
        //       "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
        //       "token": token,
        //     },
        //   }
        // );

        const decryptedData = await makeClientRequest("http://localhost:3000/v1/api/user/category","post",{},true);

        if (decryptedData.code !== "1") {
          throw new Error(decryptedData.messages || "Failed to fetch categories");
        }

        setCategories(decryptedData.data?.categories || []);
      } catch (err) {
        console.error("Error fetching categories:", err);
        toast(err.message || "Failed to fetch categories", {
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

    fetchCategories();
  }, []);

  const fetchProducts = async (filterData) => {
    setLoading(true);
    try {
      // const token = document.cookie
      //   .split("; ")
      //   .find((row) => row.startsWith("token="))
      //   ?.split("=")[1];

      // if (!token) {
      //   throw new Error("Authentication token not found");
      // }

      const data = {
        search: filterData.search || undefined,
        category: filterData.category || undefined,
        price_start: filterData.price_start ? parseFloat(filterData.price_start) : undefined,
        price_end: filterData.price_end ? parseFloat(filterData.price_end) : undefined,
      };

      const encryptedData = encrypt(data);

      // const res = await axios.post(
      //   "http://localhost:3000/v1/api/product/",
      //   encryptedData,
      //   {
      //     headers: {
      //       "Accept-Language": "en",
      //       "Content-Type": "text/plain",
      //       "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
      //       "token": token,
      //     },
      //   }
      // );

      const decryptedData = await makeClientRequest("http://localhost:3000/v1/api/product/", "POST", data, true)

      if (decryptedData.code !== "1" && decryptedData.code !== "2") {
        throw new Error(decryptedData.messages || "Failed to fetch products");
      }

      setProducts(decryptedData.data?.products || []);
      setPage(0);

    } catch (err) {
      console.error("Error fetching products:", err);
      toast(err.message || "Failed to fetch products", {
        autoClose: 2000,
        type: "error",
        position: "top-center",
        pauseOnHover: false,
        className: "bg-rose-900 text-gray-100",
        bodyClassName: "text-gray-100",
      });
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts({});
    router.refresh();
  }, []);

  const handleSubmit = async (values, { resetForm }) => {
    await fetchProducts(values);
  };

  const handleClearFilters = (resetForm) => {
    resetForm();
    fetchProducts({});
  };

  const currentItems = products.slice(page * perPage, (page + 1) * perPage);
  const handlePageClick = ({ selected }) => {
    setPage(selected);
  };


  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-6">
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
      <div className="max-w-6xl mx-auto">
        <Formik
          initialValues={initialValues}
          validationSchema={filterSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isValid, resetForm }) => (
            <Form className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 mb-6 border border-emerald-900">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label htmlFor="search" className="block text-gray-100 font-medium">
                    Search Products
                  </label>
                  <Field
                    id="search"
                    name="search"
                    type="text"
                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                    placeholder="Search by product name"
                  />
                  <ErrorMessage
                    name="search"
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
                    <option value="">All Categories</option>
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
                <div className="space-y-2">
                  <label htmlFor="price_start" className="block text-gray-100 font-medium">
                    Price From
                  </label>
                  <Field
                    id="price_start"
                    name="price_start"
                    type="number"
                    min="0"
                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                    placeholder="Min price"
                  />
                  <ErrorMessage
                    name="price_start"
                    component="div"
                    className="text-rose-200 text-sm mt-1"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="price_end" className="block text-gray-100 font-medium">
                    Price To
                  </label>
                  <Field
                    id="price_end"
                    name="price_end"
                    type="number"
                    min="0"
                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                    placeholder="Max price"
                  />
                  <ErrorMessage
                    name="price_end"
                    component="div"
                    className="text-rose-200 text-sm mt-1"
                  />
                </div>
              </div>
              <div className="mt-4 flex gap-4">
                <button
                  type="submit"
                  disabled={loading || !isValid}
                  className="bg-emerald-900 text-amber-300 font-medium py-2 px-4 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply Filters
                </button>
                <button
                  type="button"
                  onClick={() => handleClearFilters(resetForm)}
                  className="bg-rose-900 text-amber-300 font-medium py-2 px-4 rounded-lg hover:bg-rose-800 transition-colors duration-300"
                >
                  Clear Filters
                </button>
              </div>
            </Form>
          )}
        </Formik>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentItems.length === 0 ? (
            <p className="text-center text-gray-400 col-span-full text-lg">
              No products found. Try adjusting your filters.
            </p>
          ) : (
            currentItems.map((product) => (
              <div
                key={product.id}
                className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-emerald-900"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h2 className="text-2xl font-semibold text-amber-300 mb-2 line-clamp-2">
                  {product.name}
                </h2>
                <p className="text-amber-200 font-medium mb-3">
                  ${parseFloat(product.price).toFixed(2)}
                </p>
                <p className="text-gray-400 mb-2">Category: {product.cat_name}</p>
                <div className="flex justify-between items-center">
                  <Link
                    href={`/products/${product.id}`}
                    className="text-rose-200 hover:text-amber-300 font-medium px-4 py-2 rounded-lg bg-emerald-700/50 hover:bg-emerald-800 transition-colors duration-300"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <ReactPaginate
        breakLabel="..."
        nextLabel="Next >"
        onPageChange={handlePageClick}
        pageRangeDisplayed={5}
        pageCount={Math.ceil(products.length / perPage)}
        previousLabel="< Prev"
        containerClassName="pagination flex justify-center mt-4 space-x-2"
        activeClassName="bg-white text-black px-3 py-1 rounded"
        pageClassName="px-3 py-1 bg-gray-700 rounded"
        previousClassName="px-3 py-1 bg-gray-700 rounded"
        nextClassName="px-3 py-1 bg-gray-700 rounded"
        disabledClassName="opacity-50"
      />

    </main>
  );
}