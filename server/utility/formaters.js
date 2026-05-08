
export const formatters = {
    getIconURL: (gameID, iconID) => {
        if(!iconID){
            return null;
        }
        return `http://media.steampowered.com/steamcommunity/public/images/apps/${gameID}/${iconID}.jpg`
    },

    getBannerURL: (gameID) => {
        if(!gameID){
            return null;
        }
        return `https://steamcdn-a.akamaihd.net/steam/apps/${gameID}/library_600x900_2x.jpg`
    },

    getTime: (time) => {
        if(time < 60){
            return `${time}min`
        }
        return `${(time / 60).toFixed(1)}h`
    },

    getDate: (unix) => {
        return new Date(unix * 1000).toLocaleDateString()
    }

}