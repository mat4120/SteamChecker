import { useSwiper } from "swiper/react";

export const NavigationButtons = () => {
  const swiper = useSwiper();
  return (
    <div className="flex justify-between absolute top-1/2 w-full z-20 -translate-y-1/2 px-2">
      <button onClick={() => swiper.slidePrev()} className="bg-black/50 p-2 cursor-pointer">Prev</button>
      <button onClick={() => swiper.slideNext()} className="bg-black/50 p-2 cursor-pointer">Next</button>
    </div>
  );
};