import { NavLink } from "react-router-dom";
import { LayoutDashboard, Home, Trophy, Users, Contact, SquareArrowRightExitIcon, ChartBar } from "lucide-react"; // Icons
import { UserContext } from '../contexts/userContext'
import { useContext } from "react";

export const Sidebar = () => {

  const { userName } = useContext(UserContext);

  const navClass = ({ isActive }) => 
    `flex items-center gap-3 p-3 rounded-lg transition-all ${
      isActive 
        ? "bg-blue-600/20 text-blue-400 border-l-4 border-blue-500" 
        : "text-gray-400 hover:bg-gray-800 hover:text-white"
    }`;

  return (
    <aside className="w-64 bg-[#171a21] h-screen flex flex-col p-2 gap-2 border-r-1 border-gray-800">
      {<h2 className="text-white font-bold my-2">{userName===null ? "Name is private" : `Hello ${userName}`}</h2>}
      

      <NavLink to="/home" className={navClass}>
        <LayoutDashboard size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink to="/playtime" className={navClass}>
        <ChartBar size={20} />
        <span>Playtime</span>
      </NavLink>

      <NavLink to="/achievements" className={navClass}>
        <Trophy size={20} />
        <span>Achievements</span>
      </NavLink>

      <NavLink to="/friends" className={navClass}>
        <Contact size={20} />
        <span>Friends</span>
      </NavLink>
      
      <NavLink to="/" className={navClass}>
        <SquareArrowRightExitIcon size={20} />
        <span>Log Out</span>
      </NavLink>
    </aside>
  );
};