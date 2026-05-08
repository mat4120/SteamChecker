import { Treemap, Tooltip, ResponsiveContainer, XAxis, YAxis, BarChart, Bar } from "recharts";
import axios from "axios";
import { useContext, useEffect, useMemo, useState } from "react";
import { parsePlaytime } from "../utility/timePareser";
import { UserContext } from "../contexts/userContext";

export const Playtime = () => {
  const { steamId } = useContext(UserContext);
  const [allGames, setAllGames] = useState([]);
  const [recentGames, setRecentGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState("mosaic");
  const [chartDataOption, setChartDataOption] = useState("getAllGames");
  const [sortingType, setSortingType] = useState("dsc")


  useEffect(() => {
    if (!steamId) return;

    const fetchOverview = async () => {
      setLoading(true);
      try {
        const resAll = await axios.get(
          `http://localhost:8000/api/overview/${steamId}`,
        );
        const resRecent = await axios.get(
          `http://localhost:8000/api/recent/${steamId}`,
        );
        setAllGames(
          resAll.data);
        setRecentGames(resRecent.data);
      } catch (err) {
        console.error("Fetch failed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, [steamId]);

  const chartData = useMemo(() => {
    const base = chartDataOption === "getRecentGames" ? recentGames : allGames;

    let formatted = base.map((game) => ({
    name: game.name,
    hours: parseFloat(parsePlaytime(chartDataOption === "getRecentGames" ? game.twoweek_playtime : game.total_playtime).toFixed(1)),
  }));

  switch (sortingType) {
    case "asc":
      formatted.sort((a,b) => a.hours - b.hours);
      break;
    case "dsc":
      default:
        formatted.sort((a,b) => b.hours - a.hours);
        break;
    case "random":
      formatted.sort(() => Math.random() - 0,5);
      break;
  };
  return formatted.slice(0,50)
  }, [recentGames, allGames, sortingType, chartDataOption]);

  if (loading) return <div className="text-white font-bold bg-black p-10">Loading Overview...</div>;

  return (
    <div className="p-8 w-full h-162 text-white">
      <h2 className="text-2xl font-bold mb-4">Library Mosaic</h2>
      <h2>Chart Type</h2>
      <select onChange={(e) => setChartType(e.target.value)}>
        <option value={"mosaic"}>Mosaic</option>
        <option value={"bar"}>Bar</option>
      </select>
      <h2>Order</h2>
      <select onChange={(e) => setSortingType(e.target.value)}>
        <option value={"dsc"}>Descending</option>
        <option value={"asc"}>Ascending</option>
        <option value={"random"}>Random</option>
      </select>
      <h2>Data Type</h2>
      <select onChange={(e) => setChartDataOption(e.target.value)}>
        <option value={"getAllGames"}>All Time</option>
        <option value={"getRecentGames"}>2 Weeks</option>
      </select>
      <ResponsiveContainer width="100%" height="100%">
        {chartType === "mosaic" ? (
          <Treemap
            data={chartData}
            dataKey="hours"
            aspectRatio={4 / 3}
            stroke="#1b2838"
            fill="#1E88E5"
          >
            <Tooltip
              contentStyle={{
                backgroundColor: "#1b2838",
                border: "1px solid #66c0f4",
              }}
              formatter={(val, name, props) => [
                `${val} Hours`,
                props.payload.name,
              ]}
            />
          </Treemap>
        ) : (
          <BarChart data={chartData} layout="vertical" margin={{ left: 100 }}>
            <XAxis type="number" hide />
            <YAxis
              dataKey="name"
              type="category"
              width={150}
              fontSize={12}
              stroke="#9ca3af"
              interval={0} 
            />
            <Tooltip cursor={{ fill: "transparent" }} />
            <Bar dataKey="hours" fill="#1E88E5" />

          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};
