import Link from "next/link"

export default async function Category() {
    const cat = await fetch("https://fakestoreapi.com/products/categories")
    const data = await cat.json()

    return (
        <div className="flex space-x-4">
      {data.map((item) => (
        <div key={item}>
          <Link href={`/products?search=${encodeURIComponent(item.trim())}`}>
            <button className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-rose-600 rounded-md shadow-md hover:from-indigo-700 hover:to-rose-700 transition-all duration-200">
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          </Link>
        </div>
      ))}
    </div>
    )
}
