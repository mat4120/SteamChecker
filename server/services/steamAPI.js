import axios from "axios";
import { formatters } from "../utility/formaters.js";
import 'dotenv/config';


const steamURL = 'https://api.steampowered.com'
const STEAM_KEY = process.env.STEAM_KEY

export const steamAPI = {

    getGameSchema: async (gameId) => {
        try {
            const response = await axios.get(`${steamURL}/ISteamUserStats/GetSchemaForGame/v2/`, {
                params: {
                    key: STEAM_KEY,
                    appid: gameId,
                    l: "en"
                }
            });
            return response.data.game.availableGameStats.achievements;
        } catch (error) {
            console.error("Schema Fetch Error:", error.message);
        }
    },

    getOverview: async (steamId) => {
        try {
            const response = await axios.get(`${steamURL}/IPlayerService/GetOwnedGames/v1/`, {
                params: {
                    key: STEAM_KEY,
                    steamid: steamId,
                    include_appinfo: true
                }
            });
            const gamesRaw = response.data.response.games

            const summariesResponse = await axios.get(`${steamURL}/ISteamUser/GetPlayerSummaries/v0002/`, {
                params: {
                    key: STEAM_KEY,
                    steamids: steamId
                }
            });
            
            const userData = summariesResponse.data.response.players; 

            const gamesFiltered = gamesRaw.filter((game) => game.playtime_forever > 0)
            const gamesFormated = gamesFiltered.map((game) => ({
                userName: userData.personaname ? userData.personaname : null,
                name: game.name,
                appid: game.appid,
                iconUrl: formatters.getIconURL(game.appid, game.img_icon_url),
                total_playtime: formatters.getTime(game.playtime_forever),
                lastPlayed: formatters.getDate(game.rtime_last_played),
                bannerUrl: formatters.getBannerURL(game.appid)
    }));

            return gamesFormated

        } catch (error){
            throw new Error("Failed to fetch overview");
        }
    },


    getRecentlyPlayed: async (steamId) => {
        try {
            const response = await axios.get(`${steamURL}/IPlayerService/GetRecentlyPlayedGames/v0001/`, {
                params: {
                    key: STEAM_KEY,
                    steamid: steamId,
                    format: "json"
                }
            });

            const recentlyPlayedRaw = response.data.response.games
            const recentlyPlayedSorted = recentlyPlayedRaw.sort((a, b) => b.rtime_last_played - a.rtime_last_played);

            const recentlyPlayedFormated = recentlyPlayedSorted.map((game) => ({
                name: game.name,
                appid: game.appid,
                iconUrl: formatters.getIconURL(game.appid, game.img_icon_url),
                total_playtime: formatters.getTime(game.playtime_forever),
                twoweek_playtime: formatters.getTime(game.playtime_2weeks), 
    }));

            return recentlyPlayedFormated

        } catch (error){
            throw new Error("Failed to fetch recentlyPlayedGames");
        }
    },

    getFriendList: async (steamId) => {
        try {
            const response = await axios.get(`${steamURL}/ISteamUser/GetFriendList/v0001/`, {
                params: {
                    key: STEAM_KEY,
                    steamid: steamId,
                    relationship: "friend"
                }
            });

            const friendListRaw = response.data.friendslist.friends
            const friendListSorted = friendListRaw.sort((a, b) => a.friend_since - b.friend_since);

            const allIds = friendListSorted.map(f => f.steamid).join(',');
        
            const summariesResponse = await axios.get(`${steamURL}/ISteamUser/GetPlayerSummaries/v0002/`, {
                params: {
                    key: STEAM_KEY,
                    steamids: allIds
                }
            });
            
            const profiles = summariesResponse.data.response.players;

            const friendListFormated = friendListSorted.map((friend) => {
                const profileInfo = profiles.find(p => p.steamid === friend.steamid);
            return {
                steamid: friend.steamid,
                name: profileInfo ? profileInfo.personaname : "Private Profile",
                avatar: profileInfo ? profileInfo.avatarfull : "",
                friend_since: formatters.getDate(friend.friend_since),
                friend_account_time_created: profileInfo ? formatters.getDate(profileInfo.timecreated) : ""
            };
        });
            return friendListFormated

        } catch {
            throw new Error("Failed to fetch getFriendList");
        }
    },



    getUserAchievements: async (steamId, gameId) => {
        try {
            const response = await axios.get(`${steamURL}/ISteamUserStats/GetPlayerAchievements/v0001/`, {
                params: {
                    key: STEAM_KEY,
                    steamid: steamId,
                    appid: gameId,
                    relationship: "friend"
                }
            });
            const gameOverview = await steamAPI.getGameSchema(gameId)
            const userAchievementsRaw = response.data.playerstats.achievements

            const globalRes = await axios.get(`${steamURL}/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/`, {
            params: { gameid: gameId, format: "json" } 
        });
            const globalPercentagesRaw = globalRes.data.achievementpercentages.achievements
            let achievedCount = 0;


            const formatedUserAchievements = userAchievementsRaw.map((a) => {
                if (a.achieved === 1) achievedCount++;
                const achievementsInfo = gameOverview.find(p => p.name === a.apiname);
                const globalPercentage = globalPercentagesRaw.find(g => g.name === a.apiname);
            return {
                name: a.apiname,
                description: achievementsInfo ? achievementsInfo.description : "",
                achieved: a.achieved ? a.achieved : 0,
                unlocktime: a.unlocktime ? formatters.getDate(a.unlocktime) : "",    
                globalPercentage: globalPercentage ? globalPercentage.percent : "",
                icon: achievementsInfo ? achievementsInfo.icon : "",
                grayicon: achievementsInfo ? achievementsInfo.icongray : "",
            };
        });

            return {
                unlocked: achievedCount,
                total: formatedUserAchievements.length,
                achievements: formatedUserAchievements
            }

        } catch {
            throw new Error("Failed to fetch getUserAchievements");
        }

    },

    getUserSummarie: async (userId) => {
        try {
            const response = await axios.get(`${steamURL}/ISteamUser/GetPlayerSummaries/v0002/`, {
                params: {
                    key: STEAM_KEY,
                    steamids: userId
                }
            });

            return response.data.response.players[0];
        } catch (error) {
            console.error("Schema Fetch Error:", error.message);
        }
    },

    getUserSteam64: async (name) => {
        try {
            const response = await axios.get(`${steamURL}/ISteamUser/ResolveVanityURL/v0001/`, {
                params: {
                    key: STEAM_KEY,
                    vanityurl: name
                }
            });

            return response.data.response;
        } catch (error) {
            console.error("Schema Fetch Error:", error.message);
        }
    },


}