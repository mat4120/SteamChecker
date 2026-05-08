import { useEffect, useState } from 'react';
import axios from 'axios';



export const GameCard = ({ game, onClick }) => {
    const isBrokenSteamArt = game.name.toLowerCase().includes('battlefield');
    const [img, setImg] = useState(isBrokenSteamArt ? null : game.bannerUrl);
    const [triedFallback, setTriedFallback] = useState(false);

    const handleError = async () => {
      if(triedFallback) return;
      setTriedFallback(true);
      
      console.log(`Image failed for ${game.name}, checking SteamGridDB...`);

      try {
        const response = await axios.get(`http://localhost:8000/api/steamgriddb/${game.appid}`);
        if (response.data) {
          setImg(response.data.Url);
        }

      } catch {
        setImg(`https://cdn.akamai.steamstatic.com/steam/apps/${game.appid}/header.jpg`);
      };
    };

    useEffect(() => {
        if(isBrokenSteamArt) {
            handleError();
        }
    }, [])

    return (
      <div className="overflow-hidden rounded-lg bg-gray-800 cursor-pointer">
        <img 
          src={img} 
          alt={game.name}
          onError={handleError}
          onClick={onClick}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 aspect-[2/3]"
        />
      </div>
    )
  };