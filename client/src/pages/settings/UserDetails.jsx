import { useState } from 'react';
import { MdCancel } from 'react-icons/md';
import ServerAPI from '@/api';

const UserDetails = ({ user, setUser, handleAccountToggle }) => {
  // State for the new password input
  const [newPassword, setNewPassword] = useState('');

  // NEW STATE: Controls visibility of the warning banner
  const [showWarning, setShowWarning] = useState(true);

  // NEW STATES FOR PASSWORD MANAGEMENT UX
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [passwordStatusMessage, setPasswordStatusMessage] = useState('');
  const [passwordStatusType, setPasswordStatusType] = useState('info');

  const handleRoleChange = async (newRole) => {
    console.log(`Changing role to ${newRole}`);
    // Update local state immediately with the new role using functional update
    setUser((prevUser) => ({ ...prevUser, role: newRole }));

    // Construct the user payload for the API call using the intended new role
    const userPayload = { ...user, role: newRole };

    try {
      console.log('Attempting to update user state and API...');

      // Call the server API with the constructed payload
      const updatedUser = await ServerAPI.updateUser(userPayload);
      console.log('from server: updated user: ', updatedUser);
    } catch (error) {
      console.error('Error updating role:', error);
    }
  };

  const handleNewPasswordChange = (e) => {
    setNewPassword(e.target.value);
    // Clear any previous status message when the user starts typing again
    if (passwordStatusMessage) {
      setPasswordStatusMessage('');
      setPasswordStatusType('info');
    }
  };

  const handleSetPassword = async () => {
    if (!newPassword) {
      alert('Please enter a new password.');
      return;
    }

    // Reset status messages before starting the process
    setPasswordStatusMessage('');
    setPasswordStatusType('info');
    setIsSettingPassword(true);

    // Construct the payload required by the API: username and password
    const userPackage = {
      username: user.username,
      password: newPassword,
    };

    try {
      console.log(`Attempting to set new password for ${user.username}...`);

      // Call the server API with the constructed payload
      await ServerAPI.updateUser(userPackage);

      // Success handling
      setPasswordStatusMessage('✅ Password successfully updated!');
      setPasswordStatusType('success');
      setTimeout(() => {
        setPasswordStatusMessage('');
        setPasswordStatusType('info');
      }, 4000);
    } catch (error) {
      console.error('Error setting password:', error);
      // Error handling
      setPasswordStatusMessage(
        `❌ Failed to set new password: ${error.message || 'Please try again.'}`,
      );
      setPasswordStatusType('error');
    } finally {
      setIsSettingPassword(false);
    }
  };

  const handlePasswordReset = () => {
    // Now, we only allow resetting if a new password is provided.
    handleSetPassword();
  };
  return (
    <div className="space-y-8">
      {/* General Info Card */}
      <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold text-blue-700 mb-4">
          User Details: {user.username}
        </h3>

        {/* Dismiss Button for Warning */}
        {showWarning && (
          <button
            onClick={() => window.dispatchEvent(new Event('dismissWarning'))} // Assuming parent handles this event or we pass a setter
            className="hover:cursor-pointer border rounded-lg bg-red-100 p-2 text-indigo-500 hover:text-indigo-700 font-bold text-sm transition duration-150 mb-4 block flex items-center gap-2"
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
                  All actions (toggles, changes) below will trigger a real-time
                  API call to the server. Changes are saved immediately.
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
        {/* <div className="mb-6">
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
        </div> */}

        {/* Password Reset Card */}
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            Password Management
          </h3>
          <p className="text-gray-700 mb-4 text-sm">
            Use this section to securely reset the user's password.
          </p>

          {/* Status Message Display */}
          {passwordStatusMessage && (
            <div
              className={`mb-3 p-2 rounded-md text-sm ${
                passwordStatusType === 'success'
                  ? 'bg-green-100 text-green-800 border border-green-300'
                  : passwordStatusType === 'error'
                    ? 'bg-red-100 text-red-800 border border-red-300'
                    : 'bg-blue-100 text-blue-800 border border-blue-300'
              }`}
            >
              {passwordStatusMessage}
            </div>
          )}

          {/* New Password Input Field */}
          <div className="mb-4">
            <label
              htmlFor="newPassword"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              New Password (Required)
            </label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => handleNewPasswordChange(e)} // Dispatch event to parent if needed
              placeholder="Enter new password here"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500 text-sm"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePasswordReset}
              disabled={!newPassword || isSettingPassword}
              className={`py-2 px-4 font-medium rounded-md transition duration-150 shadow-md flex-grow ${
                !newPassword || isSettingPassword
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-yellow-600 text-white hover:bg-yellow-700 cursor-pointer'
              }`}
            >
              {isSettingPassword ? (
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-80"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </div>
              ) : (
                'Set New Password'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* User Delete Section */}
    </div>
  );
};

export default UserDetails;
