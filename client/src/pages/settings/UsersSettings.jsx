import React, { useState } from 'react';
import UserSearch from './UserSearch';
import AddUser from './AddUser';

const UsersSettings = () => {
  // State to manage the view: true = Search User, false = Add New User
  const [viewToggle, setViewToggle] = useState(true);

  return (
    <div className="border border-gray-100 max-w-4xl mx-auto p-6 bg-white shadow-2xl rounded-xl">
      <h2 className="text-2xl font-bold mb-6 border-b pb-2">
        User Management Settings
      </h2>

      {/* View Toggle */}
      <div className="mb-10 p-4 bg-gray-50 rounded-lg border border-gray-200 shadow-inner">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          Select Operation Mode:
        </h3>
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={() => setViewToggle(true)}
            className={`py-2 px-6 text-base font-medium rounded-lg transition duration-150 ${
              viewToggle === true
                ? 'bg-blue-600 text-white shadow-md hover:cursor-pointer'
                : 'bg-gray-200 text-gray-700 hover:bg-blue-100 border border-gray-300 hover:cursor-pointer'
            }`}
          >
            Search User Details
          </button>
          <button
            type="button"
            onClick={() => setViewToggle(false)}
            className={`py-2 px-6 text-base font-medium rounded-lg transition duration-150 ${
              viewToggle === false
                ? 'bg-green-600 text-white shadow-md hover:cursor-pointer'
                : 'bg-gray-200 text-gray-700 hover:bg-green-100 border border-gray-300 hover:cursor-pointer'
            }`}
          >
            Add New User
          </button>
        </div >
      </div>

      {/* Conditional Rendering based on viewToggle */}
      {viewToggle ? <UserSearch /> : <AddUser />}
    </div>
  );
};

export default UsersSettings;
