import { makeRequest } from "@/utils/apiCall";
import Link from "next/link";
import { encrypt } from "@/utils/encdec";

export default async function Search() {
  const g_res = await makeRequest("http://localhost:3000/v1/api/user/genre", "post", null, true);
  const m_res = await makeRequest("http://localhost:3000/v1/api/user/mood", "post", null, true);

  const genres = g_res.data.genre || [];
  const moods = m_res.data.mood || [];

  return (
    <main className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-4">Genres</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {genres.length === 0 ? (
            <p className="text-gray-400 col-span-6 text-lg">No Genres found.</p>
          ) : (
            genres.map((genre) => (
              <Link
                href={`/admin/genre/${encodeURIComponent(encrypt(encodeURIComponent(genre.id)))}`}
                key={genre.id}
                className="bg-gray-700 rounded-lg p-4 flex flex-col"
              >
                <h2 className="text-lg font-medium text-white mb-2">{genre.name}</h2>
                <img
                  src={genre.img}
                  alt={genre.name}
                  className="w-16 h-16 object-cover rounded-md"
                />
              </Link>
            ))
          )}
        </div>

        <h1 className="text-2xl font-bold text-white mb-4">Moods</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {moods.length === 0 ? (
            <p className="text-gray-400 col-span-full text-lg">No Moods found.</p>
          ) : (
            moods.map((mood) => (
              <Link
                href={`/admin/mood/${encodeURIComponent(encrypt(encodeURIComponent(mood.id)))}`}
                key={mood.id}
                className="bg-gray-700 rounded-lg p-4 flex flex-col"
              >
                <h2 className="text-lg font-medium text-white mb-2">{mood.name}</h2>
                <img
                  src={mood.img}
                  alt={mood.name}
                  className="w-16 h-16 object-cover rounded-md"
                />
              </Link>
            ))
          )}
        </div>
      </div>
    </main>
  );
}