import express from 'express';
import { steamAPI } from './services/steamAPI.js';
import cors from 'cors'
import axios from "axios";
import 'dotenv/config';

const app = express();
app.use(cors());

const SGDB_KEY = process.env.SGDB_KEY

app.get('/api/overview/:id', async (req, res) => {
    try {
        const steamId = req.params.id;
        const overviewAPI = await steamAPI.getOverview(steamId);
        res.json(overviewAPI);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});

app.get('/api/recent/:id', async (req, res) => {
    try {
        const steamId = req.params.id;
        const recentAPI = await steamAPI.getRecentlyPlayed(steamId);
        res.json(recentAPI);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});

app.get('/api/friends/:id', async (req, res) => {
    try {
        const steamId = req.params.id;
        const friendsAPI = await steamAPI.getFriendList(steamId);
        res.json(friendsAPI);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});

app.get('/api/userAchivements/:id/:game', async (req, res) => {
    try {
        const steamId = req.params.id;
        const gameId = req.params.game;
        const userAchivementsAPI = await steamAPI.getUserAchievements(steamId, gameId);
        res.json(userAchivementsAPI);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});



app.get('/api/steamgriddb/:steamGameId', async (req, res) => {
    const { steamGameId } = req.params;
    
    try {
        const IdResponse = await axios.get(
            `https://www.steamgriddb.com/api/v2/games/steam/${steamGameId}`,
            { headers: { Authorization: `Bearer ${SGDB_KEY}` } }
        );

        const gridId = IdResponse.data.data.id;

        const bannerResponse = await axios.get(
            `https://www.steamgriddb.com/api/v2/grids/game/${gridId}?dimensions=600x900`,
            { headers: { Authorization: `Bearer ${SGDB_KEY}` } }
        );

        res.json({ Url: bannerResponse.data.data[0].url });

    } catch(error) {
        res.status(404).json({ error: "Error fetching image from steamgrid" });
    }
})

app.get('/api/usersummarie/:id', async (req, res) => {
    try {
        const steamId = req.params.id;
        const summarieApi = await steamAPI.getUserSummarie(steamId);
        res.json(summarieApi);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});

app.get('/api/usersteam64/:name', async (req, res) => {
    try {
        const steamName = req.params.name;
        const steam64Res = await steamAPI.getUserSteam64(steamName);
        res.json(steam64Res);

    } catch (error){
        console.error(error)
        res.status(500).json({error: "Failed to fetch from steam"})

    }
});



app.listen(8000, () => {
    console.log('Server is running on port 8000');
});
