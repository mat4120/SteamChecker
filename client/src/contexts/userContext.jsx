import { createContext, useState } from "react";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [steamId, setSteamId] = useState("");
    const [user, setUser] = useState(null);
    const [userName, setUserName] = useState("")

    return (
        <UserContext.Provider value={{ steamId, setSteamId, user, setUser, userName, setUserName }}>
            {children}
        </UserContext.Provider>
    );
};