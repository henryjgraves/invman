import { useState } from 'react';
import ServerAPI from '@/api';

const AddUser = () => {
  // --- ADD USER FORM STATE ---
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState('user'); // Default role: user
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [createdUser, setCreatedUser] = useState('');
  // State to manage the view mode: 'form' or 'success'
  const [viewMode, setViewMode] = useState('form');

  // Handler for form submission (mocked)
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    if (!newUsername || !newPasswordInput) {
      alert('Please fill in all required fields.');
      return;
    }

    const userConfig = {
      username: newUsername,
      password: newPasswordInput,
      role: newRole,
      preferences: {
        inventoryView: 'list',
      },
    };

    try {
      const newUser = await ServerAPI.createUser(userConfig);
      if (newUser) {
        setCreatedUser(newUser.username);
        // Switch view to success mode upon successful creation
        setViewMode('success');
      }
    } catch (error) {
      console.error('Error while creating user: ', error);
    }
  };

  const handleBackToForm = () => {
    // Reset form state and switch back to the form view
    setNewUsername('');
    setNewPasswordInput('');
    setViewMode('form');
  };

  // Determine if the admin warning should be shown
  const isCreatingAdmin = newRole === 'admin';
  const isCreatingUser = newRole === 'user';
  const isCreatingManager = newRole === 'manager';

  // --- Render Success View ---
  if (viewMode === 'success') {
    return (
      <div className="space-y-8">
        {/* New User Form Card - Displaying success message */}
        <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-semibold text-green-700 mb-4">
            User Account Created Successfully!
          </h3>
          <p className="text-lg mb-6">
            The user account for {createdUser} was successfully created.
          </p>

          {/* Button to go back */}
          <button
            onClick={handleBackToForm}
            className="w-full py-3 px-4 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 hover:cursor-pointer"
          >
            Add Another User
          </button>
        </div>
      </div>
    );
  }

  // --- Render Form View (Default) ---
  return (
    <div className="space-y-8">
      {/* New User Form Card */}
      <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-green-700 mb-4">
          Add New User Account
        </h3>
        {/* Display message only if we are in form mode and createdUser is set (e.g., for debugging/initial state) */}
        {createdUser && viewMode === 'form' && (
          <p className="text-sm text-gray-500">
            Last user created: {createdUser}
          </p>
        )}

        <form onSubmit={handleAddUserSubmit} className="space-y-6">
          {/* Username Field */}
          <div>
            <label
              htmlFor="newUsername"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Username
            </label>
            <input
              id="newUsername"
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Enter desired username"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150"
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Role
              {isCreatingAdmin && (
                <span className="ml-3 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-400">
                  ADMIN: Full manager asset control and user account management
                </span>
              )}
              {isCreatingUser && (
                <span className="ml-3 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                  Standard User Account: Read only
                </span>
              )}
              {isCreatingManager && (
                <span className="ml-3 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-cyan-100 text-green-800 border border-cyan-400">
                  Manager Account: Bulk asset import, add/edit/delete assets
                </span>
              )}
            </label>
            <div className="flex space-x-4">
              {['user', 'manager', 'admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    setNewRole(role);
                  }}
                  className={`py-2 px-4 rounded-md text-sm font-medium transition duration-150 ${
                    newRole === role && role === 'admin'
                      ? 'bg-red-600 text-white shadow-lg ring-2 ring-red-300 hover:cursor-pointer' // Red highlight for admin
                      : newRole === role
                        ? 'bg-green-600 text-white shadow-lg ring-2 ring-green-300 hover:cursor-pointer' // Green highlight otherwise
                        : 'bg-gray-100 text-gray-700 hover:bg-green-50 border border-gray-200 hover:cursor-pointer'
                  }`}
                >
                  {role.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="newPasswordInput"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Default Password
            </label>
            <input
              id="newPasswordInput"
              type="password"
              value={newPasswordInput}
              onChange={(e) => setNewPasswordInput(e.target.value)}
              placeholder="Enter strong default password"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 px-4 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 hover:cursor-pointer"
          >
            Create User Account
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
