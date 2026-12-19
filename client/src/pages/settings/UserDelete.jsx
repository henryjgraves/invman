import { useState } from 'react';
import ServerAPI from '@/api';

const UserDelete = ({ user, setUser, callback }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [userDeleted, setUserDeleted] = useState(false);
  const handleDeleteUser = () => {
    // This function now serves as the initial trigger/placeholder for deletion flow setup.
    console.log(`Initiating delete process for user: ${user.username}`);
    alert('Please click "Confirm User Deletion" to proceed.');
  };

  const handleConfirmDeleteUser = async () => {
    if (!user.username) {
      alert('Cannot delete user: Username is unknown.');
      return;
    }

    // Construct the payload required by the API: username only
    const userPackage = {
      username: user.username,
    };

    try {
      console.log(`Attempting to delete user ${user.username}...`);
      await ServerAPI.deleteUser(userPackage);
      // Optionally reset search/user state here
      setConfirmDelete(false);
      setUserDeleted(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setUser({
        username: '', // Placeholder for pre-searched user
        role: 'user', // Default role
        locked: false, // Account status
      });
      callback();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(
        `❌ Failed to delete user: ${error.message || 'Please try again.'}`,
      );
    }
  };
  return (
    /* Delete User Section */
    <div className="p-6 bg-red-50 border border-red-200 rounded-lg shadow-md">
      {confirmDelete ? (
        <h3 className="text-xl font-semibold text-red-700 mb-4">
          Danger Zone: PERMANENT USER DELETION
        </h3>
      ) : (
        <h3 className="text-xl font-semibold text-red-700 mb-4">
          Danger Zone: Delete User Account
        </h3>
      )}

      {confirmDelete ? (
        <>
          <div className="flex mb-2 text-gray-700">
            Please press the confirm deletion button to continue
          </div>
          <div className="flex text-gray-700">
            Permanently deleteing: &nbsp;
            <div className="flex font-bold">{user.username}</div>
          </div>
          <p className="text-gray-700 font-bold mb-6">
            {' '}
            ⚠️ This action can NOT be undone! ⚠️
          </p>
        </>
      ) : (
        <p className="text-gray-700 mb-6">
          ⚠️ Deleting a user account is irreversible and will remove all
          associated data. Please confirm before proceeding.
        </p>
      )}
      {userDeleted ? <div className="pb-5">User deleted</div> : <></>}

      {/* Changed button to trigger confirmation flow */}
      {confirmDelete ? (
        <>
          <button
            onClick={() => setConfirmDelete(false)}
            className="mr-3 py-2 px-8 bg-gray-600 text-white font-medium rounded-md hover:bg-red-700 transition duration-150 shadow-lg hover:cursor-pointer"
          >
            Nevermind!
          </button>
          <button
            onClick={() => handleConfirmDeleteUser()}
            className="py-2 px-8 bg-red-600 text-white font-bold shadow-red rounded-md hover:bg-red-700 transition duration-150 shadow-lg hover:cursor-pointer"
          >
            CONFIRM PERMANENT DELETION
          </button>
        </>
      ) : (
        <button
          onClick={() => setConfirmDelete(true)}
          className="py-2 px-8 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 transition duration-150 shadow-lg hover:cursor-pointer"
        >
          Delete User
        </button>
      )}
    </div>
  );
};

export default UserDelete;
