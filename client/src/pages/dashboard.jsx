import { useContext, useEffect, useMemo, useState } from "react";
import { UserContext } from "../contexts/userContext";
import axios from "axios";
import { parsePlaytime } from "../utility/timePareser";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { AchievementsCard } from "../components/achievementsCard";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { NavigationButtons } from "../components/navigationButtons";
import "../App.css";
import { parseTitle } from "../utility/titleParser";
import { X } from "lucide-react";
import { FriendCard } from "../components/friendCard";

export const Dashboard = () => {
  const { steamId, userName } = useContext(UserContext);
  const [overviewAPI, setOverviewAPI] = useState([]);
  const [friendListAPI, setFriendListAPI] = useState([]);
  const [selectedFriendData, setSelectedFriendData] = useState(null);
  const [selectedGameAchievements, setSelectedGameAchievements] =
    useState(null);
  const [selectedGameOverview, setSelectedGameOverview] = useState(null);
  const [recentlyPlayedAPI, setRecentlyPlayedAPI] = useState([]);
  const [topFiveGamesRecent, setTopFiveGamesRecent] = useState([]);
  const [topFiveGamesOverview, setTopFiveGamesOverview] = useState([]);

  const [isloading, setIsLoading] = useState(true);
  const [isGameSelected, setIsGameSelected] = useState(false);
  const [isFriendSelected, setIsFriendSelected] = useState(false);

  //dashboard fetch
  useEffect(() => {
    const fetchAPIs = async () => {
      setIsLoading(true);
      try {
        const [overview, friends, recent] = await Promise.all([
          axios.get(`http://localhost:8000/api/overview/${steamId}`),
          axios.get(`http://localhost:8000/api/friends/${steamId}`),
          axios.get(`http://localhost:8000/api/recent/${steamId}`),
        ]);

        setOverviewAPI(overview.data);
        setFriendListAPI(friends.data);
        setRecentlyPlayedAPI(recent.data);

        const recentData = recent.data || [];
        const overviewData = overview.data || [];

        const top5Recent = [...recentData]
          .sort((a, b) => b.twoweek_playtime - a.twoweek_playtime)
          .slice(0, 5);
        const top5Overview = top5Recent.map((game) => {
          return overviewData.find((g) => g.appid === game.appid) || game;
        });

        setTopFiveGamesOverview(top5Overview);
        setTopFiveGamesRecent(top5Recent);
      } catch (err) {
        console.error("Error fetching Steam data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAPIs();
  }, [steamId]);

  console.log(topFiveGamesOverview);

  //Here we format data for rechart and UI
  const chartData = useMemo(() => {
    return {
      recentlyPlayedData:
        topFiveGamesRecent.map((game) => ({
          name: game.name,
          hours: parseFloat(parsePlaytime(game.twoweek_playtime).toFixed(1)),
        })) || [],

      totalPlayedData:
        overviewAPI
          ?.sort(
            (a, b) =>
              parsePlaytime(b.total_playtime) - parsePlaytime(a.total_playtime),
          )
          .slice(0, 5)
          .map((game) => ({
            name: game.name,
            hours: parseFloat(parsePlaytime(game.total_playtime).toFixed(1)),
          })) || [],

      friendsData:
        friendListAPI
          ?.sort((a, b) => {
            if (!a.friend_since) return 1;
            if (!b.friend_since) return -1;
            return new Date(a.friend_since) - new Date(b.friend_since);
          })
          .slice(0, 5)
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
          }) || [],

      topFiveData: topFiveGamesOverview || [],
    };
  }, [overviewAPI, friendListAPI, topFiveGamesOverview, topFiveGamesRecent]);

  const setSelectedGame = async (game) => {
    setIsGameSelected(true);
    setSelectedGameOverview(game);
    try {
      const userAchievementsResponse = await axios.get(
        `http://localhost:8000/api/userAchivements/${steamId}/${game.appid}`,
      );
      const userAchievementsSorted = [
        ...userAchievementsResponse.data.achievements,
      ].sort((a, b) => b.globalPercentage - a.globalPercentage);
      setSelectedGameAchievements(userAchievementsSorted);
    } catch (error) {
      console.error(error, "Error fetching Steam achievements:");
      setSelectedGameAchievements(null);
    }
  };

  const setSelectedFriend = (friend) => {
    console.log("friend");
    setIsFriendSelected(true);
    setSelectedFriendData(friend);
  };

  if (isloading)
    return (
      <div className="text-white font-bold bg-black p-10">
        Loading Dashboard...
      </div>
    );

  return (
    <div className="p-8 bg-black text-white">
      <h1 className="text-3xl font-bold pb-3">
        Stats for {userName ? userName : "name not public"}
      </h1>
      {/*Conditional render when user selects game*/}
      {isGameSelected && (
        //screen cover
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          {/*container*/}
          <div className="bg-[#1b2838] w-full max-w-4xl h-full rounded-xl flex flex-col shadow-2xl animate-fade-in">
            {/*header*/}
            <div className="p-4 border-b border-gray-700/50 flex bg-[#171d25] rounded-t-xl justify-end">
              <button
                className="p-1 bg-red-600 cursor-pointer"
                onClick={() => {
                  setIsGameSelected(false);
                  setSelectedGameAchievements(null);
                }}
              >
                <X size={17} />
              </button>
            </div>
            {/*scrollable content*/}
            <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
              {!selectedGameAchievements ? (
                <div className="flex justify-center items-center h-full text-gray-400">
                  Loading Achievements...
                </div>
              ) : (
                selectedGameAchievements.map((a) => (
                  <div className="grid grid-cols-[64px_350px_1fr_250px] items-center mx-5 p-2 bg-[#1e2a38] rounded-md">
                    <img
                      src={a.achieved === 1 ? a.icon : a.grayicon}
                      className="w-12 h-12 m-2 rounded-xl object-cover"
                    />
                    <div class>
                      <p>{parseTitle(a.name)}</p>
                      <p className="text-sm">{`${a.globalPercentage} of players have this achievement`}</p>
                    </div>
                    <p className="line-clamp-3 hover:line-clamp-8">
                      {a.description}
                    </p>
                    <p className="text-right m-5">
                      {a.unlocktime ? `Unlocked: ${a.unlocktime}` : ""}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
      {/*Conditional render when user selects friend*/}
      {isFriendSelected && (
        //screen cover
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#171a21] border-1 border-gray-700 w-full max-w-lg p-5 relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => {
                setSelectedFriend(null);
                setIsFriendSelected(false);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
            >
              <X size={20} />
            </button>
            <div className="flex flex-col items-center gap-2">
              <img
                src={selectedFriendData.avatar}
                className="w-32 h-32 border-blue-500 shadow-lg mb-2"
              />
              <h1 className="font-bold text-2xl">{selectedFriendData.name}</h1>
              <p className="text-xs font-semibold text-gray-400">
                {selectedFriendData.steamid}
              </p>
              <div className="grid grid-cols-3 gap-4 text-center w-full my-2 py-3">
                <div>
                  <p className="text-xs text-gray-400">SINCE</p>
                  <p className="text-sm font-bold">
                    {selectedFriendData.friendSince}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">DAYS</p>
                  <p className="text-sm font-bold">
                    {selectedFriendData.daysTogether}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">JOINED</p>
                  <p className="text-sm font-bold">
                    {selectedFriendData.accCreationDate}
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
      {/*grid container*/}
      <div className="bg-gray-900/50 border-1 border-gray-800 rounded-xl grid grid-cols-2 items-center">
        {/*Topleft recent graph*/}
        <div className="h-[300px] w-full">
          <h1 className="text-xl font-bold mb-4 text-center">
            Recent Games PlayTime
          </h1>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.recentlyPlayedData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="#125bda"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#9ca3af"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1b2838",
                  border: "1px solid #66c0f4",
                }}
                itemStyle={{ color: "#fff" }}
              />
              <Bar dataKey="hours" fill="#66c0f4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/*Top right Top 5 games 2weeks*/}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4 text-center">
            Recent Games Achievements
          </h2>

          <div className="flex flex-row items-center w-full max-w-[500px] mx-auto px-30">
            <Swiper
              modules={[Pagination]}
              slidesPerView={1}
              pagination={{ clickable: true, dynamicBullets: true }}
              className="static-swiper p-15"
            >
              {chartData.topFiveData.map((game) => (
                <SwiperSlide key={game.appid}>
                  <div className="pb-7">
                    <AchievementsCard
                      game={game}
                      onClick={() => setSelectedGame(game)}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>

        {/*Bottom left top 5 games graph*/}
        <div className="h-[300px] w-full">
          <h1 className="text-xl font-bold mb-4 text-center">
            Top 5 of All Time
          </h1>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.totalPlayedData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#374151"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="#125bda"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#9ca3af"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1b2838",
                  border: "1px solid #66c0f4",
                }}
                itemStyle={{ color: "#fff" }}
              />
              <Bar dataKey="hours" fill="#66c0f4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/*Bottom right Top 5 friends*/}
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4 text-center">Top 5 Friends</h2>

          <div className="flex flex-row items-center w-full max-w-[500px] mx-auto px-30">
            <Swiper
              modules={[Pagination]}
              slidesPerView={1}
              pagination={{ clickable: true, dynamicBullets: true }}
              className="static-swiper p-15"
            >
              {chartData.friendsData.map((friend) => (
                <SwiperSlide key={friend.steamid}>
                  <div className="pb-7">
                    <FriendCard
                      friend={friend}
                      onClick={() => setSelectedFriend(friend)}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </div>
  );
};
