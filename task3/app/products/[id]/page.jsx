
import StockTracker from "./Tracker";

export default async function ProductDetails({params}){

    const {id} = await params;

    const pro = await fetch(`https://fakestoreapi.com/products/${id}`, {next: {revalidate: 60}});
    const proData = await pro.json();

    return (
        <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-rose-50 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex justify-center">
            <img
              src={proData.image}
              alt={proData.title}
              className="max-w-full h-auto rounded-lg shadow-md object-contain max-h-96"
            />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-rose-600 mb-4">
              {proData.title}
            </h1>
            <p className="text-lg text-gray-600 mb-4">{proData.description}</p>
            <p className="text-xl font-semibold text-gray-800 mb-2">
              Category: <span className="capitalize">{proData.category}</span>
            </p>
            <p className="text-xl font-semibold text-gray-800 mb-2">
              Price: ${proData.price.toFixed(2)}
            </p>
            <div className="flex items-center mb-4">
              <p className="text-lg text-gray-800">
                Rating: {proData.rating.rate} / 5 ({proData.rating.count} reviews)
              </p>
            </div>
            <StockTracker id={id} />

          </div>
        </div>
      </div>
    </main>
    )
}