import { decrypt, encrypt } from "@/utils/encdec";
import Link from "next/link";
import { cookies } from "next/headers";
import axios from "axios";
import AddToCart from "./AddToCart";

export default async function ProductDetails({ params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    const {id} = await params;
    const productId = id;

    const res = await axios.post(
      "http://localhost:3000/v1/api/product/",
      encrypt({ product_id: productId }),
      {
        headers: {
          "Accept-Language": "en",
          "Content-Type": "text/plain",
          "api-key": encrypt(process.env.NEXT_PUBLIC_API_KEY),
          "token": token,
        },
      }
    );

    const encryptedData = await res.data;
    const decryptedData = decrypt(encryptedData);

    if (decryptedData.code !== "1") {
      throw new Error(decryptedData.messages || "Failed to fetch product details");
    }

    const product = decryptedData.data?.products[0] || null;

    if (!product) {
      throw new Error("Product not found");
    }

    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-4">
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-8 border border-emerald-900">
          <Link
            href="/products"
            className="text-rose-200 hover:text-amber-300 font-medium mb-6 inline-block"
          >
            &larr; Back to Products
          </Link>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-64 object-cover rounded-lg"
              />
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl font-bold text-amber-300">{product.name}</h1>
              <p className="text-amber-200 font-medium text-xl">${product.price}</p>
              <p className="text-gray-300">{product.description}</p>
              <p className="text-gray-400">Category: {product.cat_name}</p>
              <AddToCart productId={product.id} is_added={product.is_added} />
            </div>
          </div>
        </div>
      </main>
    );
  } catch (error) {
    console.error("Error fetching product details:", error.message);
    return (
      <main className="flex justify-center items-center min-h-screen">
        <p className="text-rose-300 text-lg font-medium">
          Error loading product details. Please try again later.
        </p>
      </main>
    );
  }
}