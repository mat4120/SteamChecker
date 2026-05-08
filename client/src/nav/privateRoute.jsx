import { UserContext } from "../contexts/userContext";
import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";

export const PrivateRoute = () => {
    const { steamId } = useContext(UserContext);

    if(!steamId) {
        return <Navigate to={"/"} replace />;
    }

    return <Outlet/>
};