import { Suspense } from "react";

export default async function Product(){

    const data = await fetch('https://fakestoreapi.com/products')
    const products = await data.json()

    const avgPrice = products.reduce((acc, product) => acc + product.price, 0) / products.length;
    const totalCount = products.length;

    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return (
        <div>
            <h1>Products</h1>
            <p>Total Products: {totalCount}</p>
            <p>Average Price: ${avgPrice.toFixed(2)}</p>
        </div>
    )
}