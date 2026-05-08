export const parseTitle = (title) => {
    return title.toLowerCase().replaceAll("_", " ").split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

}