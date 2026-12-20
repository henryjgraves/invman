import React, { useState } from 'react';
import UserDetails from './UserDetails'; // Import the new component
import UserDelete from './UserDelete';
import { useAuth } from '@/hooks/auth';
import ServerAPI from '@/api';

// Dummy data for listing all users (Mockup)
const dummyDataUsers = [
  { username: 'admin_user', role: 'admin', locked: false, isActive: true },
  { username: 'john.doe', role: 'user', locked: false, isActive: true },
  { username: 'jane.smith', role: 'user', locked: true, isActive: false },
];

const UserSearch = () => {
  const auth = useAuth();
  // --- MODE STATE ---
  const [userSearchType, setUserSearchType] = useState('search'); // 'search' or 'list'

  // --- SEARCH USER STATE ---
  const [searchTerm, setSearchTerm] = useState('');
  const [validSearch, setValidSearch] = useState(true);
  const [userDeleted, setUserDeleted] = useState(false);
  const [user, setUser] = useState({
    username: '', // Placeholder for pre-searched user
    role: 'user', // Default role
    locked: false, // Account status
    isActive: true, // Added isActive to match dummy data structure
  });

  // State to track if the search form has been submitted
  const [userFormSubmitted, setUserFormSubmitted] = useState(false);

  // Handlers (mocked)
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm) return; // Prevent search if term is empty
    if (searchTerm === auth.user.username) return;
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
    setUserDeleted(true); // Reset deletion flag on search term clear
    setUserFormSubmitted(false);
  };

  // --- LISTING MODE HANDLERS ---
  const handleListUserClick = (userItem) => {
    console.log('Selected user from list:', userItem.username);
    setUser(userItem);
    setSearchTerm(userItem.username);
    setUserFormSubmitted(true);
    setValidSearch(true);
    setUserDeleted(false);
  };

  return (
    <>
      {/* Search Section */}
      <section className="mb-10 p-6 bg-blue-50 rounded-lg border border-blue-200 shadow-inner">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">
          Search User
        </h3>

        {/* Mode Toggle */}
        {/* <div className="mb-6 flex items-center gap-4">
            <span className="font-medium text-gray-700">Operation Mode:</span>
            <button
                onClick={() => setUserSearchType('search')}
                className={`py-2 px-4 rounded-lg font-medium transition duration-150 ${
                    userSearchType === 'search' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-blue-100'
                }`}
            >
                Search User
            </button>
            <button
                onClick={() => setUserSearchType('list')}
                className={`py-2 px-4 rounded-lg font-medium transition duration-150 ${
                    userSearchType === 'list' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-200 text-gray-700 hover:bg-blue-100'
                }`}
            >
                List All Users
            </button>
        </div> */}

        {/* Search Form (Always visible, but context changes based on mode) */}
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

      {/* List View Rendering */}
      {userSearchType === 'list' && (
        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-blue-700 mb-4">
            All Users ({dummyDataUsers.length})
          </h3>
          <div className="space-y-4">
            {dummyDataUsers.map((u) => (
              <div
                key={u.username}
                className="p-4 border border-gray-100 rounded-md flex justify-between items-center hover:bg-gray-50 transition duration-150 cursor-pointer"
                onClick={() => handleListUserClick(u)}
              >
                <div>
                  <p className="text-lg font-semibold text-blue-700">
                    {u.username}
                  </p>
                  <p
                    className={`text-sm ${u.role === 'admin' ? 'text-red-600' : 'text-green-600'}`}
                  >
                    Role: {u.role.toUpperCase()}
                  </p>
                </div>
                <button
                  className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition duration-150"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent triggering list item click handler
                    handleListUserClick(u);
                  }}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default UserSearch;
