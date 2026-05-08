import { useMemo, useState } from 'react';



export const FriendCard = ({ friend, onClick }) => {
    const [isHovering, setIsHovering] = useState(false);

    const days = useMemo(() => {
    if (!friend.friendSince) return 0;

    const friendDate = new Date(friend.friendSince);
    const today = new Date();

    return Math.floor((today - friendDate) / (1000 * 60 * 60 * 24));

}, [friend.friendSince]);


    return (
      <div className="flex flex-col overflow-hidden items-center cursor-pointer" onClick={onClick} onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
        <img 
          src={friend.avatar} 
          alt={friend.name}
          className="w-full h-full object-cover rounded-lg"
        />
        {isHovering && (
            <div className='absolute inset-0'>
                <p>{days}</p>
            </div>
        )}
        <h1>{friend.name}</h1>
      </div>
      
    )
  };