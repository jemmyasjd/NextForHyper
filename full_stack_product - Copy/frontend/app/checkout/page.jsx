"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";

export default function Checkout() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });

  const initialValues = {
    pay_type: "",
    address: "",
  };

  const checkoutSchema = Yup.object().shape({
    pay_type: Yup.string()
      .oneOf(["cash", "card", "upi"], "Invalid payment type")
      .required("Payment type is required"),
    address: Yup.string()
      .required("Address is required")
      .test("is-valid-address", "Invalid address", (value) =>
        addresses.some((addr) => addr.id === parseInt(value))
      ),
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      setLoading(true);
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];

        const res = await axios.post(
          "http://localhost:3000/v1/api/user/address",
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
        console.log(decryptedData);

        if (decryptedData.code !== "1" && decryptedData.code !== "2") {
          throw new Error(decryptedData.messages || "Failed to fetch addresses");
        }

        setAddresses(decryptedData.data?.address || []);
      } catch (err) {
        console.error("Error fetching addresses:", err);
        toast("Failed to fetch addresses", {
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

    const fetchCart = async () => {
      setLoading(true);
      try {
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("token="))
          ?.split("=")[1];

        const res = await axios.post(
          "http://localhost:3000/v1/api/user/getcart",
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
          throw new Error(decryptedData.messages || "Failed to fetch cart");
        }

        setCart({
          items: decryptedData.data?.items || [],
          total: decryptedData.data?.total || 0,
        });
      } catch (err) {
        console.error("Error fetching cart:", err);
        toast("Failed to fetch cart", {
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

    fetchAddresses();
    fetchCart();
  }, []);

  const handleSubmit = async (values) => {
    setLoading(true);
    const data = {
      pay_type: values.pay_type,
      total_price: cart.total,
      address: parseInt(values.address),
    };

    const encryptedData = encrypt(data);

    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];
      const response = await axios.post(
        "http://localhost:3000/v1/api/user/placeorder",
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
      console.log(decryptedRes);

      if (decryptedRes.code === "1") {
        toast("Order placed successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        setTimeout(() => {
          router.push("/orders"); 
        }, 2000);
      } else {
        throw new Error(decryptedRes.messages || "Failed to place order");
      }
    } catch (err) {
      console.error("Error placing order:", err);
      toast(err.message || "Failed to place order", {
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-4">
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
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Formik
          initialValues={initialValues}
          validationSchema={checkoutSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, handleChange, handleBlur, isValid }) => (
            <Form className="contents">
              {/* Address Selection */}
              <div className="lg:col-span-2 bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-bold text-amber-300">Select Address</h2>
                  <Link
                    href="/address"
                    className="bg-emerald-900 text-amber-300 font-medium py-2 px-4 rounded-lg hover:bg-emerald-800 transition-colors duration-300"
                  >
                    Add New Address
                  </Link>
                </div>
                {addresses.length === 0 ? (
                  <p className="text-gray-400 text-lg">
                    No addresses found. Please add an address to proceed.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className="flex items-center p-4 bg-gray-900 rounded-lg border border-emerald-900 hover:bg-gray-800 transition-colors duration-300"
                      >
                        <input
                          type="radio"
                          name="address"
                          value={addr.id.toString()}
                          checked={values.address === addr.id.toString()}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className="mr-4 accent-amber-300"
                        />
                        <div>
                          <p className="text-amber-300 font-medium">
                            {addr.type.charAt(0).toUpperCase() + addr.type.slice(1)} Address
                          </p>
                          <p className="text-gray-100">
                            {addr.area}, {addr.road}, Block {addr.block}, #{addr.number}
                          </p>
                        </div>
                      </label>
                    ))}
                    {errors.address && touched.address && (
                      <div className="text-rose-200 text-sm mt-2">{errors.address}</div>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
                <h2 className="text-3xl font-bold text-amber-300 mb-6">Order Details</h2>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="pay_type" className="block text-gray-100 font-medium">
                      Payment Type
                    </label>
                    <select
                      id="pay_type"
                      name="pay_type"
                      value={values.pay_type}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                    >
                      <option value="">Select payment type</option>
                      <option value="cash">Cash</option>
                      <option value="card">Card</option>
                      <option value="upi">UPI</option>
                    </select>
                    {errors.pay_type && touched.pay_type && (
                      <div className="text-rose-200 text-sm mt-1">{errors.pay_type}</div>
                    )}
                  </div>

                  <input type="hidden" name="address" value={values.address} />

                  <h3 className="text-xl font-semibold text-amber-300 mt-8 mb-4">
                    Cart Summary
                  </h3>
                  {cart.items.length === 0 ? (
                    <p className="text-gray-400">Your cart is empty.</p>
                  ) : (
                    <div className="space-y-4">
                      {cart.items.map((item) => (
                        <div
                          key={item.product_id}
                          className="flex items-center gap-4 bg-gray-900 p-4 rounded-lg border border-emerald-900"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <p className="text-amber-300 font-medium">{item.name}</p>
                            <p className="text-gray-100">
                              Qty: {item.quantity} x ${parseFloat(item.price).toFixed(2)} = $
                              {parseFloat(item.total).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                      <p className="text-lg font-semibold text-amber-300">
                        Total: ${parseFloat(cart.total).toFixed(2)}
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !isValid || addresses.length === 0}
                    className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Place order"
                  >
                    {loading ? "Submitting..." : "Place Order"}
                  </button>
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}