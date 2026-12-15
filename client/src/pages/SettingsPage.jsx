import { useContext } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Navigator from '../components/Navigator.jsx';

const SettingsPage = () => {
  const { getUser } = useAuth();

  return (
    <>
      <Navigator />
      <div className="w-full min-h-[calc(100vh-64px)] flex items-start justify-center p-8 bg-gray-50">
        <div className="w-full max-w-3xl space-y-12">
          {/* Header */}
          <header className="mb-8 border-b pb-4">
            <h1 className="text-3xl font-extrabold text-gray-900">
              Account & App Settings
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your profile and customize the application experience.
            </p>
          </header>

          {/* User Settings Section */}
          <section className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-indigo-700 mb-6 border-b pb-2">
              👤 User Profile Settings
            </h2>

            {/* Password Change Form */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800">Change Password</h3>
              <p className="text-sm text-gray-500">
                Enter your current password and a new password to update your credentials.
              </p>

              {/* Form Group: Current Password */}
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  placeholder="Enter current password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
              </div>

              {/* Form Group: New Password */}
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
              </div>

              {/* Form Group: Confirm New Password */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Update Password
              </button>
            </div>
          </section>

          {/* App Settings Section */}
          <section className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-green-700 mb-6 border-b pb-2">
              ⚙️ Application Settings
            </h2>

            {/* Banner Configuration */}
            <div className="mb-8 p-6 bg-green-50 rounded-lg border border-green-200/50">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                Banner Customization <span className="ml-2 text-sm text-green-600">(App Setting)</span>
              </h3>

              {/* Banner Text */}
              <div className="mb-5">
                <label htmlFor="bannerText" className="block text-sm font-medium text-gray-700 mb-1">
                  Banner Headline Text
                </label>
                <input
                  id="bannerText"
                  type="text"
                  placeholder="Enter new banner headline (e.g., Welcome back!)"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150"
                />
              </div>

              {/* Banner Logo */}
              <div className="mb-5">
                <label htmlFor="bannerLogo" className="block text-sm font-medium text-gray-700 mb-2">
                  Banner Logo Image
                </label>
                <div className="flex items-center space-x-4">
                    <input
                        id="bannerLogo"
                        type="file"
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-100 file:text-green-700 hover:file:bg-green-200 cursor-pointer"
                    />
                </div>
                <p className="mt-1 text-xs text-gray-500">Upload a new logo image (PNG/JPG).</p>
              </div>
            </div>

            {/* List View Preference */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Display Preferences</h3>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                <label htmlFor="listViewPreference" className="text-base font-medium text-gray-700 cursor-pointer">
                  Enable List View Display (vs. Grid)
                </label>
                <div className="relative inline-block w-16 mr-2 align-middle select-none has-tooltip">
                  <input
                    id="listViewPreference"
                    name="toggle"
                    type="checkbox"
                    className="toggle-checkbox hidden appearance-none cursor-pointer bg-gray-300 hover:bg-indigo-500"
                  />
                  <label
                    for="listViewPreference"
                    className="toggle-label block overflow-hidden h-6 rounded-full cursor-pointer bg-gray-300 transition duration-200 ease-in-out"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-1 top-1 bg-white w-5 h-5 rounded-full shadow transform ring-0 transition duration-200 ease-in-out translate-x-0"
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Save App Settings
              </button>
            </div>
          </section>

        </div>
      </div>
    </>
  );
};

export default SettingsPage;
