import { useState, useContext, useEffect } from "react";
import { UserContext } from "../contexts/userContext";
import axios from "axios";
import { GameCard } from "../components/gameCard";
import { parseTitle } from "../utility/titleParser";

export const Achievements = () => {
  const { steamId } = useContext(UserContext);
  const [userAchievementsAPI, setUserAchievementsAPI] = useState([]);
  const [overviewAPI, setOverviewAPI] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGameSelected, setIsGameSelected] = useState(false);
  const [selectedGameOverview, setSelectedGameOverview] = useState(null);
  const [gameSearchQuerry, setGameSearchQuerry] = useState("");

  useEffect(() => {
    if (!steamId) return;

    const fetchOverview = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `http://localhost:8000/api/overview/${steamId}`,
        );
        setOverviewAPI(response.data);
      } catch (err) {
        console.error("Error fetching Steam data overview:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, [steamId]);

  const setSelectedGame = async (game) => {
    setIsGameSelected(true);
    setSelectedGameOverview(game);
    try {
      const userAchievementsResponse = await axios.get(
        `http://localhost:8000/api/userAchivements/${steamId}/${game.appid}`,
      );
      const userAchievementsSorted = [...userAchievementsResponse.data.achievements].sort(
        (a, b) => b.globalPercentage - a.globalPercentage,
      );
      setUserAchievementsAPI(userAchievementsSorted);
    } catch (error) {
      console.error(error, "Error fetching Steam achievements:");
      setUserAchievementsAPI(null);
    }
  };

  const filteredGames = overviewAPI.filter((game) =>
    game.name.toLowerCase().includes(gameSearchQuerry.toLowerCase())
  );
  
  //Api is loading
  if (loading)
    return (
      <div className="text-white font-bold bg-black p-10">Loading Achievements...</div>
    );

  //There is game selected  
  if (isGameSelected) {
    return (
      <div>
        <div>
          <button
            className="p-2 bg-red-500 hover:bg-red-600 font-bold ml-5 mt-5 rounded-md cursor-pointer"
            onClick={() => {
              setIsGameSelected(false);
              setUserAchievementsAPI([]);
            }}
          >
            Return
          </button>
          <div className="flex flex-col">
            <h1 className="">{selectedGameOverview.name}</h1>
            {userAchievementsAPI === null ? (
              <h1 className="text-white">
                This game does not have any achievements
              </h1>
            ) : (
              <div className="text-white flex flex-col gap-2 ">
                {userAchievementsAPI.map((a) => (
                  <div className="grid grid-cols-[64px_350px_1fr_250px] items-center mx-5 bg-[#1e2a38] rounded-md">
                    <img
                      src={a.achieved === 1 ? a.icon : a.grayicon}
                      className="w-12 h-12 m-2 rounded-xl object-cover"
                    />
                    <div>
                      <p>{parseTitle(a.name)}</p>
                      <p className="text-sm">{`${a.globalPercentage} of players have this achievement`}</p>
                    </div>
                    <p>{a.description}</p>
                    <p className="text-right m-5">
                      {a.unlocktime ? `Unlocked: ${a.unlocktime}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
  //When there is no game selected
  return (
    <div className="mt-5 p-5 text-white flex flex-col">
      <div className="flex flex-row justify-between">
        <h1 className="text-3xl font-bold">Achievements</h1>
        <input
          type="text"
          placeholder="Search"
          value={gameSearchQuerry}
          onChange={(e) => setGameSearchQuerry(e.target.value)}
          className="border-1 border-white text-xl rounded-xl p-1 flex-1 max-w-1/4"
        />
      </div>
      {/*grid*/}
      <div className="grid grid-cols-4 gap-5 mt-5">
        {filteredGames.length > 0 ? (
          filteredGames.map((g) => (
            <GameCard
              key={g.appid}
              game={g}
              onClick={() => setSelectedGame(g)}
            />
          ))
        ) : (
          <p>No games found matching "{gameSearchQuerry}"</p>
        )}
      </div>
    </div>
  );
};
