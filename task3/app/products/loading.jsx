export default function Loading() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-rose-50 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="flex space-x-2 justify-center mb-4">
            <div className="w-4 h-4 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "0s" }}></div>
            <div className="w-4 h-4 bg-rose-600 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
            <div className="w-4 h-4 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
          </div>
          <p className="text-lg font-semibold text-gray-600">Loading Products...</p>
        </div>
      </div>
    );
  }