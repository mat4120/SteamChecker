import { useContext, useState } from "react";
import { UserContext } from '../contexts/userContext'
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const HomePage = () => {
    const { setSteamId, setUser, setUserName } = useContext(UserContext);
    const [steamIdBox, setSteamIdBox] = useState("")



    const navigate = useNavigate();

    const onSubmit = async (e) => {
        e.preventDefault();
        console.log(steamIdBox)
        //dev only
        if(!steamIdBox){
            setSteamId("76561198409676216")
            setUser(true)
            setUserName("username")
            navigate("/home")
        }
        try {
            let finalSteamId = steamIdBox.trim();
            if(steamIdBox.includes("steamcommunity.com")){
                const cleanName = steamIdBox
                        .replace("https://steamcommunity.com/", "") 
                        .replace("id/", "")
                        .replace("profiles/", "")
                        .replace(/\//g, "")
                        .trim();
                console.log(cleanName)
                finalSteamId = cleanName
            }

            const isAlreadyID = /^\d{17}$/.test(finalSteamId);

                if (!isAlreadyID) {
                    const idResponse = await axios.get(`http://localhost:8000/api/usersteam64/${finalSteamId}`);
                    
                    finalSteamId = idResponse.data.steamid
                }



            const response = await axios.get(`http://localhost:8000/api/usersummarie/${finalSteamId}`)
            const userData = response.data
            setSteamId(finalSteamId)
            setUser(true)
            setUserName(userData.personaname ? userData.personaname : "username is private")
            navigate("/home")

        } catch (error) {
            console.log("error fetching provided user", error)
        }
        
}
    



    return (
    <div className="min-h-screen w-full bg-[#171a21] text-white">
        <div className="w-1/2 flex flex-col bg-[#1e2a38] mx-auto p-15 ">
            <h1>SteamChecker</h1>
            <p>Lookup your steam data</p>
            <p>Enter Steam64, Steam Profile Link or your customURL(if you have one)</p>

            <form onSubmit={onSubmit} className="flex flex-row items-center">
                <input onChange={(e) => setSteamIdBox(e.target.value)} placeholder="Steam64Id, CustomURL or ProfileURl" className="flex-1 border-1 border-white p-2"></input>
                <button className="p-2 bg-red-500 cursor-pointer">Submit</button>
            </form>
            <div className="">
                <p>This app uses API publicly provided by steam to format data and display it in orgainzed way.</p>
                <p>Please make sure your profile is public.</p>
                <a href="asdasdsa" className="underline cursor-pointer">How do I make it public?</a>
            </div>
        </div>
    </div>
  )
}

