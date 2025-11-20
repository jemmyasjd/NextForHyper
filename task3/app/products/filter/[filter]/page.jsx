import Link from "next/link"
import Category from "../../Category"

export default async function Filter({params}){
    const {filter }  = await params
    const filterParams = decodeURIComponent(filter)
    const proCat = await fetch(`https://fakestoreapi.com/products/category/${filterParams}`)
    const proCatData = await proCat.json()

    return (

        <main>
            <div className="grid">
                    {proCatData.map(product => (
                        <div key={product.id}>
                            <Link href={`/products/id/${product.id}`}>
                            <h2>{product.title}</h2>
                            <p>${product.price}</p>
                            </Link>
                        </div>
                    ))}
                </div>
        </main>
    )
}