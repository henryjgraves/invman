import React, { useState } from 'react';
import { MdCancel } from 'react-icons/md';

import ServerAPI from '@/api';

const UserSearch = () => {
  // --- SEARCH USER STATE ---
  const [searchTerm, setSearchTerm] = useState('');
  const [validSearch, setValidSearch] = useState(true);
  const [user, setUser] = useState({
    username: '', // Placeholder for pre-searched user
    role: 'user', // Default role
    locked: false, // Account status
  });

  // State to track if the search form has been submitted
  const [userFormSubmitted, setUserFormSubmitted] = useState(false);

  // State for the new password input
  const [newPassword, setNewPassword] = useState('');

  // NEW STATE: Controls visibility of the warning banner
  const [showWarning, setShowWarning] = useState(true);

  // Handlers (mocked)
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm) return; // Prevent search if term is empty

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

  const handleRoleChange = (newRole) => {
    console.log(`Changing role to ${newRole}`);
    // Mocking state update
    setUser((prev) => ({ ...prev, role: newRole }));
  };

  const handleAccountToggle = () => {
    // The original handler accepted a status argument which was unused in the component body.
    console.log(`Toggling account status`);
    // Mocking state update
    setUser((prev) => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
  };

  const handleSetPassword = () => {
    if (!newPassword) {
      alert('Please enter a new password.');
      return;
    }
    console.log(`Setting new password for ${user.username}`);
    alert(`New password set successfully for ${user.username}! (Mock)`);
    setNewPassword(''); // Clear the input after successful mock action
  };

  const handlePasswordReset = () => {
    // If no new password is provided, we assume a simple reset/temporary password flow
    if (!newPassword) {
      console.log('Initiating standard password reset...');
      alert('Standard password reset initiated successfully (Mock)');
    } else {
      handleSetPassword(); // Use the dedicated setter if a password was entered
    }
  };

  const handleDeleteUser = () => {
    if (
      window.confirm(
        `Are you sure you want to delete the user ${user.username}? This action cannot be undone.`,
      )
    ) {
      console.log(`Deleting user: ${user.username}`);
      alert('User deletion initiated successfully (Mock)');
      // Optionally reset search/user state here
    }
  };

  const handleSaveChanges = () => {
    console.log('Saving changes for user:', user.username);
    alert(`Changes saved successfully for ${user.username}! (Mock)`);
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
        </p>
      </section>

      {/* User Controls Section - Conditional Rendering */}
      {userFormSubmitted && (
        <div className="space-y-8">
          {/* General Info Card */}
          <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold text-blue-700 mb-4">
              User Details: {user.username}
            </h3>

            {/* Dismiss Button for Warning */}
            {showWarning && (
              <button
                onClick={() => setShowWarning(false)}
                className="border rounded-lg bg-red-100 p-2 text-indigo-500 hover:text-indigo-700 font-bold text-sm transition duration-150 mb-4 block flex items-center gap-2"
                aria-label="Hide warning banner"
              >
                <MdCancel />
                (Dismiss Warning)
              </button>
            )}

            {/* Real-time Transaction Warning (Toggleable) */}
            {showWarning && (
              <div
                className="p-3 bg-indigo-100 border-l-4 border-indigo-500 text-indigo-800 mb-6"
                role="alert"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold">⚠️ Live Updates:</p>
                    <p className="text-sm">
                      All actions (toggles, changes) below will trigger a
                      real-time API call to the server. Changes are saved
                      immediately.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Role Modification */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <div className="flex space-x-4">
                {['user', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => handleRoleChange(role)}
                    className={`py-2 px-4 rounded-md text-sm font-medium transition duration-150 ${
                      user.role === role
                        ? 'bg-blue-600 text-white shadow-lg ring-2 ring-blue-300 hover:cursor-pointer'
                        : 'bg-gray-100 text-gray-700 hover:bg-blue-50 border border-gray-200 hover:cursor-pointer'
                    }`}
                  >
                    {role.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Account Status (Lock/Unlock) */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Account Lock
              </label>
              <button
                onClick={handleAccountToggle}
                className={`py-2 px-4 rounded-md text-sm font-medium transition duration-150 ${
                  user.isActive
                    ? 'bg-red-500 hover:bg-red-600' // Keep red for lock action
                    : 'bg-green-500 hover:bg-green-600' // Keep green for unlock action
                } text-white shadow-md hover:cursor-pointer`}
              >
                {user.isActive ? 'Lock Account' : 'Unlock Account'}
              </button>
            </div>

            {/* Password Reset Card */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                Password Management
              </h3>
              <p className="text-gray-700 mb-4 text-sm">
                Use this section to securely reset the user's password.
              </p>

              {/* New Password Input Field */}
              <div className="mb-4">
                <label
                  htmlFor="newPassword"
                  className="block text-xs font-medium text-gray-700 mb-1"
                >
                  New Password (Optional)
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={handleNewPasswordChange}
                  placeholder="Enter new password here"
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handlePasswordReset}
                  className="py-2 px-4 bg-yellow-600 text-white font-medium rounded-md hover:bg-yellow-700 transition duration-150 shadow-md flex-grow hover:cursor-pointer"
                >
                  {newPassword ? 'Set New Password' : 'Reset Password'}
                </button>
              </div>
            </div>
          </div>

          {/* Delete User Section */}
          <div className="p-6 bg-red-50 border border-red-200 rounded-lg shadow-md">
            <h3 className="text-xl font-semibold text-red-700 mb-4">
              Danger Zone: Delete User Account
            </h3>
            <p className="text-gray-700 mb-6">
              ⚠️ Deleting a user account is irreversible and will remove all
              associated data. Please confirm before proceeding.
            </p>
            <button
              onClick={handleDeleteUser}
              className="py-2 px-8 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition duration-150 shadow-lg hover:cursor-pointer"
            >
              Delete User Permanently
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default UserSearch;
