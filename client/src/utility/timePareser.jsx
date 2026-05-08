export const parsePlaytime = (time) => {
    if(!time) return 0;

    const trimmed = time.toLowerCase().trim()

    if(trimmed.includes('h')) {
        return parseFloat(trimmed.replace('h', ''));
    } else if (trimmed.includes('min')) {
        return parseFloat(trimmed.replace('min', '')) / 60;
    }

};