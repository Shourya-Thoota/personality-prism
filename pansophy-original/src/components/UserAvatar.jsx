import React from 'react';

// A custom upload normalizes to user.photo_url (AuthContext) but a few call
// sites still pass the raw Better Auth user shape, where it's user.image —
// support both so every avatar badge picks up an uploaded photo the same way.
export default function UserAvatar({ user, initial, className = '' }) {
  const photoUrl = user?.photo_url || user?.image || '';
  if (!photoUrl) return initial ?? null;
  return (
    <img
      src={photoUrl}
      alt=""
      className={`h-full w-full rounded-full object-cover ${className}`}
    />
  );
}
