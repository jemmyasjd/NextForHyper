import { makeRequest } from "@/utils/apiCall";

export default async function Stats() {
  const getStats = async () => {
    const stats = await makeRequest("http://localhost:3000/v1/api/admin/stats", "post", null, true);
    return stats;
  };

  const response = await getStats();
  const mostFav = response.data?.mostfav || [];
  const songs = response.data?.songs || [];

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-amber-300 mb-8">Song Stats</h1>
        
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-amber-300 mb-4">Most Favorite Songs</h2>
          {mostFav.length === 0 ? (
            <p className="text-center text-gray-400 text-lg">No Most Favorite Songs found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mostFav.slice(0, 3).map((song) => (
                <div
                  key={song.id}
                  className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-emerald-900"
                >
                  <img
                    src={song.image_url}
                    alt={song.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <h3 className="text-xl font-semibold text-amber-300 mb-2 line-clamp-2">{song.name}</h3>
                  <p className="text-gray-100 mb-1">Artist: {song.artist || "Unknown"}</p>
                  <p className="text-gray-100 mb-1">Total Likes: {song.total_likes || 0}</p>
                  <p className="text-gray-100 mb-1">Total Fav: {song.total_fav || 0}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-semibold text-amber-300 mb-4">All Songs</h2>
          {songs.length === 0 ? (
            <p className="text-center text-gray-400 text-lg">No Songs found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {songs.map((song) => (
                <div
                  key={song.id}
                  className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-emerald-900"
                >
                  <img
                    src={song.image_url}
                    alt={song.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <h3 className="text-xl font-semibold text-amber-300 mb-2 line-clamp-2">{song.name}</h3>
                  <p className="text-gray-100 mb-1">Artist: {song.artist || "Unknown"}</p>
                  <p className="text-gray-100 mb-1">Total Likes: {song.total_likes || 0}</p>

                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}