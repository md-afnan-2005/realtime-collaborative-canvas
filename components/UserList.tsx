
import React from 'react';
import { User } from '../types';

interface UserListProps {
  users: User[];
  currentUser: User;
}

export const UserList: React.FC<UserListProps> = ({ users, currentUser }) => {
  return (
    <div className="absolute top-4 right-4 flex flex-col items-end gap-2 z-20">
      <div className="flex -space-x-2 overflow-hidden mb-2">
        {users.slice(0, 5).map(user => (
          <div
            key={user.id}
            title={user.name}
            className={`inline-block h-10 w-10 rounded-full ring-2 ring-white transition-transform hover:-translate-y-1 ${user.id === currentUser.id ? 'z-10' : ''}`}
            style={{ backgroundColor: user.color }}
          >
            <div className="flex h-full w-full items-center justify-center text-white font-bold text-sm">
                {user.name.charAt(0)}
            </div>
          </div>
        ))}
        {users.length > 5 && (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-500 ring-2 ring-white">
            +{users.length - 5}
          </div>
        )}
      </div>
      
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-white/20">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Active Creators</h3>
        <ul className="space-y-2">
          {users.map(user => (
            <li key={user.id} className="flex items-center gap-2 text-sm">
              <span 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: user.color }} 
              />
              <span className={`font-medium ${user.id === currentUser.id ? 'text-indigo-600' : 'text-gray-700'}`}>
                {user.name} {user.id === currentUser.id && '(You)'}
              </span>
              {user.isDrawing && (
                <span className="flex h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
