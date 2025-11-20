'use client'
import useSWR from 'swr'

function getRandomPrice(base) {
  return (base + (Math.random() - 0.5) * 5).toFixed(2)
}

export default function StockTracker({ id }) {
  const fetcher = async () => {
    const res = await fetch(`https://fakestoreapi.com/products/${id}`)
    const data = await res.json()
    return getRandomPrice(data.price)
  }

  const { data: price } = useSWR(`product-price-${id}`, fetcher, { refreshInterval: 2000 })

  return (<div className="mt-4 text-lg font-medium text-green-600 animate-pulse">
    Live Price: ${price || 'Loading...'}
  </div>)
}