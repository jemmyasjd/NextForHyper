export default async function ProductStats(){

    const data = await fetch('https://fakestoreapi.com/products')
    const products = await data.json()

  

    const avgPrice = products.reduce((acc, product) => acc + product.price, 0) / products.length;
    const totalCount = products.length;

    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600 mb-4">
        Product Stats
      </h1>
      <p className="text-gray-700 text-lg mb-2">
        <span className="font-semibold">Total Products:</span> {totalCount}
      </p>
      <p className="text-gray-700 text-lg">
        <span className="font-semibold">Average Price:</span> ${avgPrice.toFixed(2)}
      </p>
    </div>
    )
}