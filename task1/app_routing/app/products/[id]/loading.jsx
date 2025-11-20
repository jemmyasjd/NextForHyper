// app/products/[id]/loading.jsx
export default function Loading() {
    return (
      <main className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
          <div className="p-8">
            <div className="h-8 bg-gray-300 rounded w-3/4 mx-auto mb-6"></div>
            <div className="flex justify-center mb-6">
              <div className="bg-gray-300 w-full max-w-sm h-80 rounded-lg"></div>
            </div>
            <div className="space-y-4 mb-6">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-5/6"></div>
              <div className="h-4 bg-gray-300 rounded w-4/6"></div>
            </div>
            <div className="flex justify-center">
              <div className="h-6 bg-gray-300 rounded w-24"></div>
            </div>
          </div>
        </div>
      </main>
    );
  }
  