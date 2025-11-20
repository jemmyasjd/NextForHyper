import { Suspense } from "react"
import Product from "./Product"
import Category from "./Category"
import ProductStats from "./Stats"

export default function Products({searchParams}){
    return(
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-rose-50 p-6">
            <div className="max-w-7xl mx-auto">
                <Suspense fallback={<div className="text-center text-gray-600 text-lg">Loading...</div>}>
                <ProductStats />
                </Suspense>
                <Product search={searchParams.search} />
            </div>
    </div>
    )
}