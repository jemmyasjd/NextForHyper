import React from 'react'

const getProduct = async (id) => {
  const res = await fetch(`https://fakestoreapi.com/products/${id}`)
  return res.json()
}

const ProductPage = async ({ params }) => {
  const data = await getProduct(params.id)

  return (
    <main className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8" >
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            {data.title}
          </h1>
          <div className="flex justify-center mb-6">
            <img 
              src={data.image} 
              alt={data.title}
              className="w-full max-w-sm h-80 object-contain rounded-lg"
            />
          </div>
          <p className="text-gray-600 text-lg mb-6 text-center leading-relaxed">
            {data.description}
          </p>
          <div className="flex justify-center">
            <p className="text-2xl font-semibold text-green-600">
              ${data.price?.toFixed(2)}
            </p>

          </div>
        </div>
      </div>
    </main>
  )
}

export default ProductPage
