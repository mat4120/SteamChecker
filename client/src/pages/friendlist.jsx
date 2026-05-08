import React from "react";
import { useState, useContext, useEffect } from "react";
import { UserContext } from "../contexts/userContext";
import axios from "axios";
import { Heart, X } from "lucide-react";

export const Friendlist = () => {
  const { steamId } = useContext(UserContext);
  const [friendListAPI, setFriendListAPI] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFriend, setSelectedFriend] = useState(null);

  useEffect(() => {
    if (!steamId) return;

    const fetchAPIs = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8000/api/friends/${steamId}`,
        );

        const formatedFriends = response.data
          ?.sort((a, b) => {
            if (!a.friend_since) return 1;
            if (!b.friend_since) return -1;
            return new Date(a.friend_since) - new Date(b.friend_since);
          })
          .map((friend) => {
            const friendDate = new Date(friend.friend_since);
            const today = new Date();
            const days = friend.friend_since
              ? Math.floor((today - friendDate) / (1000 * 60 * 60 * 24))
              : 0;

            return {
              name: friend.name,
              steamid: friend.steamid,
              friendSince: friend.friend_since,
              daysTogether: days,
              accCreationDate: friend.friend_account_time_created,
              avatar: friend.avatar,
            };
          })

        setFriendListAPI(formatedFriends);
      } catch (err) {
        console.error("Error fetching Steam data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAPIs();
  }, [steamId]);

  if (loading)
    return (
      <div className="text-white font-bold bg-black p-10">Loading Friends...</div>
    );

  return (
    <div className="text-white">
      {selectedFriend && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#171a21] border-1 border-gray-700 w-full max-w-lg p-5 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => {
                setSelectedFriend(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>
            <div className="flex flex-col items-center gap-2">
              <img
                src={selectedFriend.avatar}
                className="w-32 h-32 border-blue-500 shadow-lg mb-2"
              />
              <h1 className="font-bold text-2xl">{selectedFriend.name}</h1>
              <p className="text-xs font-semibold text-gray-400">{selectedFriend.steamid}</p>
              <div className="grid grid-cols-3 gap-4 text-center w-full my-2 py-3">
                <div>
                  <p className="text-xs text-gray-400">SINCE</p>
                  <p className="text-sm font-bold">
                    {selectedFriend.friendSince}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">DAYS</p>
                  <p className="text-sm font-bold">
                    {selectedFriend.daysTogether}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">JOINED</p>
                  <p className="text-sm font-bold">
                    {selectedFriend.accCreationDate}
                  </p>
                </div>
              </div>
              <button
                className="p-2 bg-blue-500/50 hover:bg-blue-600 cursor-pointer rounded-lg"
                onClick={() =>
                  window.open(
                    `https://steamcommunity.com/profiles/${selectedFriend.steamid}`,
                    "_blank",
                  )
                }
              >
                View Steam Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/*friends divs*/}
      <div className="flex flex-col mt-15 p-2 gap-3">
        <p className="font-bold text-3xl">Click to Expand</p>
        {friendListAPI.map((f) => (
          <label className="items-center group cursor-pointer">
            <div
              key={f.steamid}
              onClick={() => setSelectedFriend(f)}
              className="grid grid-cols-[144px_1fr_60px] text-white bg-[#171a21] hover:bg-[#262c38] items-center rounded-xl transition-all duration-200 "
            >
              <img
                src={f.avatar}
                className="h-36 w-36 rounded-xl object-cover"
              />
              <p className="ml-5 text-2xl">{f.name}</p>
              <Heart size={20} color="red" />
            </div>
          </label>
        ))}
      </div>
    </div>
  );
};
