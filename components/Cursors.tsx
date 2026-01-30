
import React from 'react';
import { User } from '../types';
import { INTERNAL_CANVAS_SIZE } from '../constants';

interface CursorsProps {
  users: User[];
  currentUser: User;
}

export const Cursors: React.FC<CursorsProps> = ({ users, currentUser }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {users.filter(u => u.id !== currentUser.id).map(user => {
        // We translate the internal 2000x2000 coordinates back to percentages for visual placement
        const left = (user.cursor.x / INTERNAL_CANVAS_SIZE.width) * 100;
        const top = (user.cursor.y / INTERNAL_CANVAS_SIZE.height) * 100;

        return (
          <div
            key={user.id}
            className="absolute transition-all duration-75 ease-out flex flex-col items-start gap-1 z-10"
            style={{ left: `${left}%`, top: `${top}%`, transform: 'translate(-5px, -5px)' }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-md"
            >
              <path
                d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
                fill={user.color}
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>
            <span 
              className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-sm whitespace-nowrap"
              style={{ backgroundColor: user.color }}
            >
              {user.name}
            </span>
          </div>
        );
      })}
    </div>
  );
};
