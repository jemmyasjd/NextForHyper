"use client";

import React, { useEffect, useState, useCallback } from "react";
import { debounce } from "lodash";
import { makeClientRequest } from "@/utils/secureApiCall";
import DeleteSong from "./DeleteSong";
import Link from "next/link";
import { encrypt } from "@/utils/encdec";
import { useRouter } from "next/navigation";

export default function Songs() {
  const [songs, setSongs] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const router = useRouter();

  const fetchSongs = async (search) => {
    try {
      const body = search ? { search:search } : null;
      const response = await makeClientRequest("http://localhost:3000/v1/api/admin/song", "post", body, true);
      if (response.code === "1") {
        setSongs(response.data.songs);
      } else {
        setSongs([]);
      }
    } catch (err) {
      console.error("Error fetching songs:", err);
      setSongs([]);
    }
  };

  useEffect(() => {
    fetchSongs();
    router.refresh();
  }, []);

  const debouncedSearch = debounce((value) => {
      if (value.trim() === "") {
        fetchSongs();
      } else {
        fetchSongs(value);
      }
    }, 500)
   

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-amber-300">Songs</h1>
          <Link
            href="/admin/songs/add"
            className="bg-emerald-900 text-amber-300 font-medium py-2 px-4 rounded-lg hover:bg-emerald-800 transition-colors duration-300"
          >
            Add Song
          </Link>
        </div>
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by song name or artist"
            value={searchValue}
            onChange={handleSearch}
            className="w-full max-w-md px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300"
          />
          <Link href={"/admin/search"} className="px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300">🗂️</Link>
          <Link href={"/admin/trendy"} className="px-4 py-2 bg-gray-900 text-gray-100 rounded-lg border border-emerald-900 focus:ring-2 focus:ring-amber-300 focus:outline-none transition-colors duration-300">🔥</Link>

        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {songs.length === 0 ? (
            <p className="text-center text-gray-400 col-span-full text-lg">
              No Songs found.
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
                <p className="text-gray-100 mb-1">Artist: {song.artist || ""}</p>
                <p className="text-gray-100 mb-1">Genre: {song.genre_name || ""}</p>
                <p className="text-gray-100 mb-3">Mood: {song.mood_name || ""}</p>
                <div className="flex justify items-center gap-2">
                  <Link
                    href={`/admin/songs/${encodeURIComponent(encrypt(encodeURIComponent(song.id)))}`}
                    className="text-rose-200 hover:text-amber-300 font-medium px-4 mr-1 py-2 rounded-lg bg-emerald-700/50 hover:bg-emerald-800 transition-colors duration-300"
                  >
                    Edit
                  </Link>
                  <DeleteSong songId={song.id} isDeleted={song.is_deleted} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}