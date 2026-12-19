import React, { useState } from 'react';
import UserDetails from './UserDetails'; // Import the new component
import UserDelete from './UserDelete';

import ServerAPI from '@/api';

const UserSearch = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [validSearch, setValidSearch] = useState(true);
  const [userDeleted, setUserDeleted] = useState(false);
  const [user, setUser] = useState({
    username: '', // Placeholder for pre-searched user
    role: 'user', // Default role
    locked: false, // Account status
  });

  // State to track if the search form has been submitted
  const [userFormSubmitted, setUserFormSubmitted] = useState(false);

  // Handlers (mocked)
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm) return; // Prevent search if term is empty
    setUserDeleted(false);
    const search = {
      username: searchTerm,
    };
    try {
      const user = await ServerAPI.getUser(search);
      if (user.data) {
        console.log('found user: ', user);

        setUser((prev) => ({ ...prev, username: searchTerm }));
        setUser(user.data);
        setUserFormSubmitted(true); // Set flag to show controls after successful search submission
        setValidSearch(true);
      } else {
        setValidSearch(false);
        setUser({});
      }
    } catch (error) {
      console.error('Error searching for user: ', error);
    }
  };

  const handleAccountToggle = () => {
    // The original handler accepted a status argument which was unused in the component body.
    console.log(`Toggling account status`);
    // Mocking state update
    setUser((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const userDeletedCallback = () => {
    setSearchTerm('');
  };

  return (
    <>
      {/* Search Section */}
      <section className="mb-10 p-6 bg-blue-50 rounded-lg border border-blue-200 shadow-inner">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">
          Search User
        </h3>
        <form onSubmit={handleSearch} className="flex gap-3">
          <input
            type="text"
            placeholder="Enter username or email..."
            value={searchTerm}
            onChange={(e) => {
              setValidSearch(true);
              setSearchTerm(e.target.value);
            }}
            className="flex-grow p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition duration-150 disabled:opacity-50 hover:cursor-pointer"
            disabled={!searchTerm}
          >
            Search
          </button>
        </form>
        <p className="pt-1 text-red-500 font-[600]">
          {validSearch ? '' : 'User not found!'}
          {userDeleted ? 'User deleted.' : ''}
        </p>
      </section>

      {/* User Controls Section - Conditional Rendering */}
      {userFormSubmitted && (
        <>
          <UserDetails
            user={user}
            setUser={setUser}
            handleAccountToggle={handleAccountToggle}
          />
          <div className="pt-5">
            <UserDelete
              user={user}
              setUser={setUser}
              callback={userDeletedCallback}
            />
          </div>
        </>
      )}
    </>
  );
};

export default UserSearch;
