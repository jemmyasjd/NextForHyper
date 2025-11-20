import { makeRequest } from "@/utils/apiCall";
import Fav from "../songs/Fav";


export default async function Favourite(){

    const fetchSongs = async () => {
        const response = await makeRequest("http://localhost:3000/v1/api/user/getfav","post",null,true);

        return response.data.favorites;
    }

    const songs = await fetchSongs();

    return (
        <main className="">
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
                <Fav songId={song.id} isFav={1} />
                </div>
              </div>
            ))
          )}
        </div>
        </main>
    )
}