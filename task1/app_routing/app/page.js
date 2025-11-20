import Link from 'next/link';
import Image from 'next/image';

export default async function Home() {
  const res = await fetch('https://fakestoreapi.com/products');
  const products = await res.json();

  return (
    <main>
      <div className="grid grid-cols-4 gap-4">
        {products.map((product) => (
          <div className="border-2 border-black p-4" key={product.id}>
            <Image src={product.image} alt={product.title} width={200} height={200} />
            <h1 className="text-lg font-semibold">{product.title}</h1>
            <p className="text-gray-600">${product.price}</p>
            <Link href={`/products/${product.id}`}>
                <button className="bg-white text-black border-2  p-2 rounded-md flex items-center hover:bg-black hover:text-white ">
                  View
                </button>
            </Link>
          </div>
        ))}
      </div>
    </main>
  );
}
