"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { decrypt } from "@/utils/encdec";
import { makeClientRequest } from "@/utils/secureApiCall";

export default function AddProduct() {
    const router = useRouter();
    const {id} = useParams();
    const decId = decrypt(decodeURIComponent(id))
    const [loading, setLoading] = useState(false);
    const [mood, setMood] = useState([]);
    const [genre, setGenre] = useState([]);
    const [initialValues,setInitialValues]= useState({
        name: "",
        image: "",
        preview: "",
        artist: "",
        category: "",
        genre: "",
        mood: "",
    });

    const productSchema = Yup.object().shape({
        name: Yup.string().required("Name is required"),
        image: Yup.string().url("Invalid URL").required("Image URL is required"),
        preview: Yup.string().url("Invalid URL").required("Preview URL is required"),
        artist: Yup.string().required("Artist is required"),
        genre: Yup.string()
            .required("Genre is required")
            .test("is-valid-category", "Invalid category", (value) =>
                genre.some((g) => g.id === parseInt(value))
            ), mood: Yup.string()
                .required("Mood is required")
                .test("is-valid-category", "Invalid category", (value) =>
                    mood.some((m) => m.id === parseInt(value))
                ),
    });

    useEffect(() => {

        if (!decId) {
            toast("No song ID provided", {
              autoClose: 2000,
              type: "error",
              position: "top-center",
              pauseOnHover: false,
              className: "bg-rose-900 text-gray-100",
              bodyClassName: "text-gray-100",
            });
            router.push("/admin/songs");
            return;
          }

          const fetchSong = async () => {
            setLoading(true);
            try {
              const decryptedData = await makeClientRequest("http://localhost:3000/v1/api/admin/song","post",{song_id : decId},true);

              const song = decryptedData.data?.songs?.[0];

              if (song) {
                setInitialValues({
                    name: song.name || "",
                    image: song.image_url || "",
                    preview: song.preview_url ||  "",
                    artist: song.artist || "",
                    genre: song.genre_id || "",
                    mood:song.mood_id || "",
                });
              } else {
                throw new Error("Song not found");
              }
            } catch (err) {
              console.error("Error fetching songs:", err);
              toast("Failed to fetch song data", {
                autoClose: 2000,
                type: "error",
                position: "top-center",
                pauseOnHover: false,
                className: "bg-rose-900 text-gray-100",
                bodyClassName: "text-gray-100",
              });
              router.push("/admin/songs");
            } finally {
              setLoading(false);
            }
          };

        const fetchGenre = async () => {
            try {
                const decryptedData = await makeClientRequest("http://localhost:3000/v1/api/user/genre", "post",null,true);

                if (decryptedData.code !== "1") {
                    throw new Error(decryptedData.messages || "Failed to fetch genre");
                }

                setGenre(decryptedData.data?.genre || []);
            } catch (err) {
                console.error("Error fetching genre:", err);
                toast("Failed to fetch genre", {
                    autoClose: 2000,
                    type: "error",
                    position: "top-center",
                    pauseOnHover: false,
                    className: "bg-rose-900 text-gray-100",
                    bodyClassName: "text-gray-100",
                });
            }
        };

        const fetchMood = async () => {
            try {
                const decryptedData = await makeClientRequest("http://localhost:3000/v1/api/user/mood", "post",null,true);
                if (decryptedData.code !== "1") {
                    throw new Error(decryptedData.messages || "Failed to fetch genre");
                }

                setMood(decryptedData.data?.mood || []);
            } catch (err) {
                console.error("Error fetching mood:", err);
                toast("Failed to fetch mood", {
                    autoClose: 2000,
                    type: "error",
                    position: "top-center",
                    pauseOnHover: false,
                    className: "bg-rose-900 text-gray-100",
                    bodyClassName: "text-gray-100",
                });
            }
        };
        fetchSong();
        fetchGenre();
        fetchMood();
    }, []);

    const handleSubmit = async (values) => {
        setLoading(true);
        let data = {
            name: values.name,
            image_url: values.image,
            artist : values.artist,
            preview_url: values.preview,
            genre_id: parseInt(values.genre),
            mood_id: parseInt(values.mood),
            song_id : parseInt(decId)
        };

        try {
          
            const decryptedRes = await makeClientRequest("http://localhost:3000/v1/api/admin/update", "post", data, true);

            if (decryptedRes.code === "1") {
                toast("Song edited successfully!", {
                    autoClose: 1500,
                    type: "success",
                    position: "top-center",
                    pauseOnHover: false,
                    className: "bg-emerald-900 text-amber-300",
                    bodyClassName: "text-amber-300",
                });

                setTimeout(() => {
                    router.push("/admin/songs");
                }, 2000);
            } else {
                throw new Error(decryptedRes.messages || "Failed to add product");
            }
        } catch (err) {
            console.error("Error adding product:", err);
            toast(err.message || "Failed to add product", {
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
                    Edit Song
                </h2>
                <Formik
                    initialValues={initialValues}
                    validationSchema={productSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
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
                                <label htmlFor="artist" className="block text-gray-100 font-medium">
                                    Artist
                                </label>
                                <Field
                                    id="artist"
                                    name="artist"
                                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                                    placeholder="Enter artist name"
                                />
                                <ErrorMessage
                                    name="artist"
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
                                <label htmlFor="preview" className="block text-gray-100 font-medium">
                                    Preview URL
                                </label>
                                <Field
                                    id="preview"
                                    name="preview"
                                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                                    placeholder="Enter preview URL"
                                />
                                <ErrorMessage
                                    name="preview"
                                    component="div"
                                    className="text-rose-200 text-sm mt-1"
                                />
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="category" className="block text-gray-100 font-medium">
                                    Genre
                                </label>
                                <Field
                                    id="genre"
                                    name="genre"
                                    as="select"
                                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                                >
                                    <option value="">Select a genre</option>
                                    {genre.map((g) => (
                                        <option key={g.id} value={g.id}>
                                            {g.name}
                                        </option>
                                    ))}
                                </Field>
                                <ErrorMessage
                                    name="genre"
                                    component="div"
                                    className="text-rose-200 text-sm mt-1"
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="category" className="block text-gray-100 font-medium">
                                    Mood
                                </label>
                                <Field
                                    id="mood"
                                    name="mood"
                                    as="select"
                                    className="w-full px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
                                >
                                    <option value="">Select a mood</option>
                                    {mood.map((m) => (
                                        <option key={m.id} value={m.id}>
                                            {m.name}
                                        </option>
                                    ))}
                                </Field>
                                <ErrorMessage
                                    name="mood"
                                    component="div"
                                    className="text-rose-200 text-sm mt-1"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading || !isValid}
                                className="w-full bg-emerald-900 text-amber-300 font-medium py-3 rounded-lg hover:bg-emerald-800 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                aria-label="Add product"
                            >
                                {loading ? "Submitting..." : "Add Product"}
                            </button>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}