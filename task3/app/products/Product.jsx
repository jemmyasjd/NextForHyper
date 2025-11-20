import Link from "next/link";

export default async function Product({search}){
    console.log(search)
    const data = search? await fetch(`https://fakestoreapi.com/products/category/${search}`,{ cache: 'force-cache' }) : await fetch('https://fakestoreapi.com/products',{ cache: 'force-cache' })
    const products = await data.json();


    return (
        <main className="mt-8">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 p-4"
            >
              <Link href={`/products/${p.id}`}>
                <li className="text-gray-800 text-lg font-medium hover:text-indigo-600 transition-colors duration-200">
                  {p.title}
                </li>
              </Link>
            </div>
          ))}
        </ul>
      </main>
    )
}