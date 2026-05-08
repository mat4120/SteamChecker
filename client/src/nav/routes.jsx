import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";
import { HomePage } from "../pages/homepage";
import { Dashboard } from "../pages/dashboard";
import { PrivateRoute } from "./privateRoute";
import { Sidebar } from "./sideBar";
import { Playtime } from "../pages/playtimePage";
import { Achievements } from "../pages/achievements";
import { SignIn } from "../pages/signin";
import { Friendlist } from "../pages/friendlist";


const AppLayout = () => {
  return (
    <div className="flex h-screen bg-black overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export const AppRoutes = () => {
  return (
    <Router>
      <Routes>
          <Route path="/" element={<HomePage />} />
          <Route element={<PrivateRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/home" element={<Dashboard />} />
                <Route path="/playtime" element={<Playtime />} />
                <Route path="/achievements" element={<Achievements />} />
                <Route path="/friends" element={<Friendlist />} />
          </Route>

        </Route>
      </Routes>
    </Router>
  );
};
