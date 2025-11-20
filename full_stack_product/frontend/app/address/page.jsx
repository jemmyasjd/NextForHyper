"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt, encrypt } from "@/utils/encdec";

export default function AddAddress() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialValues = {
    address: "",
    area: "",
    number: "",
    block: "",
    road: "",
    type: "home",
  };

  const addressSchema = Yup.object().shape({
    address: Yup.string().required("Address is required"),
    area: Yup.string().required("Area is required"),
    number: Yup.number()
      .typeError("Number must be a number")
      .integer("Number must be an integer")
      .required("Number is required"),
    block: Yup.string().required("Block is required"),
    road: Yup.string().required("Road is required"),
    type: Yup.string()
      .oneOf(["home", "office"], "Type must be home or office")
      .required("Type is required"),
  });

  const handleSubmit = async (values) => {
    setLoading(true);
    const data = {
      address: values.address,
      area: values.area,
      number: values.number,
      block: values.block,
      road: values.road,
      type: values.type,
    };

    const encryptedData = encrypt(data);

    try {
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];
      const response = await axios.post(
        "http://localhost:3000/v1/api/user/addaddress",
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
        toast("Address added successfully!", {
          autoClose: 1500,
          type: "success",
          position: "top-center",
          pauseOnHover: false,
          className: "bg-emerald-900 text-amber-300",
          bodyClassName: "text-amber-300",
        });

        setTimeout(() => {
          router.push("/checkout");
        }, 2000);
      } else {
        throw new Error(decryptedRes.messages || "Failed to add address");
      }
    } catch (err) {
      console.error("Error adding address:", err);
      toast(err.message || "Failed to add address", {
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
          Add Address
        </h2>
        <Formik
          initialValues={initialValues}
          validationSchema={addressSchema}
          onSubmit={handleSubmit}
        >
          {({ isValid }) => (
            <Form className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="address" className="block text-gray-100 font-medium">
                  Address
                </label>
                <Field
                  id="address"
                  name="address"
                  as="textarea"
                  rows="4"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300 resize-y"
                  placeholder="Enter full address"
                />
                <ErrorMessage
                  name="address"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="area" className="block text-gray-100 font-medium">
                  Area
                </label>
                <Field
                  id="area"
                  name="area"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter area"
                />
                <ErrorMessage
                  name="area"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="number" className="block text-gray-100 font-medium">
                  Number
                </label>
                <Field
                  id="number"
                  name="number"
                  type="number"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter address number"
                />
                <ErrorMessage
                  name="number"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="block" className="block text-gray-100 font-medium">
                  Block
                </label>
                <Field
                  id="block"
                  name="block"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter block"
                />
                <ErrorMessage
                  name="block"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="road" className="block text-gray-100 font-medium">
                  Road
                </label>
                <Field
                  id="road"
                  name="road"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                  placeholder="Enter road"
                />
                <ErrorMessage
                  name="road"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="type" className="block text-gray-100 font-medium">
                  Type
                </label>
                <Field
                  id="type"
                  name="type"
                  as="select"
                  className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                >
                  <option value="home">Home</option>
                  <option value="office">Office</option>
                </Field>
                <ErrorMessage
                  name="type"
                  component="div"
                  className="text-rose-200 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isValid}
                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Add address"
              >
                {loading ? "Submitting..." : "Add Address"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}