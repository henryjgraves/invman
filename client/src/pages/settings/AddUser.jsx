import { useState } from 'react';
import ServerAPI from '@/api';

const AddUser = () => {
  // --- ADD USER FORM STATE ---
  const [newUsername, setNewUsername] = useState('');
  const [newRole, setNewRole] = useState('user'); // Default role: user
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [createdUser, setCreatedUser] = useState('');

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
        console.log('new user!');
        setCreatedUser(newUser.username);
      }
    } catch (error) {
      console.error('Error while creating user: ', error);
    }
  };

  // Determine if the admin warning should be shown
  const isCreatingAdmin = newRole === 'admin';

  return (
    <div className="space-y-8">
      {/* New User Form Card */}
      <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-green-700 mb-4">
          Add New User Account
        </h3>
        <p>{createdUser}</p>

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
                <span className="ml-3 inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                  CREATING ADMIN USER
                </span>
              )}
            </label>
            <div className="flex space-x-4">
              {['user', 'admin'].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setNewRole(role)}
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
