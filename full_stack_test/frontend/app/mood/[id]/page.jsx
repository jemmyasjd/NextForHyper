import Fav from "@/app/songs/Fav";
import Like from "@/app/songs/Like";
import { makeRequest } from "@/utils/apiCall";
import { decrypt } from "@/utils/encdec";
import Link from "next/link";



export default async function Mood({params}){
    const {id} = await params;
    const decId = decrypt(decodeURIComponent(id));


    const fetchSongs = async () => {
        const response = await makeRequest("http://localhost:3000/v1/api/user/song","post",{mood_id : decId},true);

        return response.data.songs;
    }

    const songs = await fetchSongs();

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-6">
            <div className="flex justify-start items-center mb-6">
          <h1 className="text-3xl font-bold text-amber-300">{songs[0]?.mood_name} Songs</h1>
          <Link href={"/search"} className="px-4 py-2 ml-2.5 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300">🗂️</Link>
        </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {songs.length === 0 ? (
            <p className="text-center text-gray-400 col-span-full text-lg">
              No Fav Songs found.
            </p>
          ) : (
            songs.map((song) => (
              <div
                key={song.id}
                className="bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl shadow-lg p-6 hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-emerald-900"
              >
                <img
                  src={song.image_url}
                  alt={song.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h2 className="text-2xl font-semibold text-amber-300 mb-2 line-clamp-2">
                  {song.name}
                </h2>
                <p className="text-gray-100 mb-1">Artist: {song.artist}</p>
                <p className="text-gray-100 mb-1">Genre: {song.genre_name}</p>
                <p className="text-gray-100 mb-3">Mood: {song.mood_name}</p>
                 <div className="flex justify items-center gap-2">
                                  <Like songId={song.id} isLiked={song.is_liked} />
                                  <Fav songId={song.id} isFav={song.is_fav} />
                                </div>
              </div>
            ))
          )}
        </div>
        </main>
    )
}