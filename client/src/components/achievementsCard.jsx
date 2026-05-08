import { useEffect, useState } from "react";
import axios from "axios";
import { useContext } from "react";
import { UserContext } from "../contexts/userContext";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export const AchievementsCard = ({ game, onClick }) => {
  const brokenGames = ["battlefield", "torchlight", "scritchy", "last report"];
  const isBrokenSteamArt = brokenGames.some((title) =>
    game.name.toLowerCase().includes(title),
  );
  const [img, setImg] = useState(isBrokenSteamArt ? null : game.bannerUrl);
  const [triedFallback, setTriedFallback] = useState(false);
  const [achievementsTotal, setAchievementsTotal] = useState(null);
  const [achievementsUnlocked, setAchievementsUnlocked] = useState(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const { steamId } = useContext(UserContext);

  const handleError = async () => {
    if (triedFallback) return;
    setTriedFallback(true);

    console.log(`Image failed for ${game.name}, checking SteamGridDB...`);

    try {
      const response = await axios.get(
        `http://localhost:8000/api/steamgriddb/${game.appid}`,
      );
      if (response.data) {
        setImg(response.data.Url);
      }
    } catch {
      setImg(
        `https://cdn.akamai.steamstatic.com/steam/apps/${game.appid}/header.jpg`,
      );
    }
  };

  //
  const getCardAchievements = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/api/userAchivements/${steamId}/${game.appid}`,
      );
      setAchievementsTotal(response.data.total);
      setAchievementsUnlocked(response.data.unlocked);
    } catch (error) {
      console.error("failed to fetch achievements for card", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isBrokenSteamArt) {
      handleError();
    }
    getCardAchievements();
  }, []);

  const pieData = [
    { name: "Unlocked", value: achievementsUnlocked, color: "#66c0f4" },
    {
      name: "Locked",
      value: achievementsTotal - achievementsUnlocked,
      color: "#1f2937",
    },
  ];

  return (
    <div
      className="relative overflow-hidden rounded-lg bg-gray-800 cursor-pointer"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <img
        src={img}
        alt={game.name}
        onError={handleError}
        onClick={onClick}
        className="w-full h-full object-cover  duration-300 aspect-[2/3]"
      />
      {isHovering && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 pointer-events-none">
          <div className="w-24 h-24 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={30}
                  outerRadius={45}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-bold text-white">
                {achievementsTotal > 0
                  ? Math.round((achievementsUnlocked / achievementsTotal) * 100)
                  : 0}
                %
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
