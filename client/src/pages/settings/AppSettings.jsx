import { useState } from 'react';
/**
 *
 * @returns
 */
const AppSettings = () => {
  // State for Banner Headline Text
  const [bannerText, setBannerText] = useState('');

  // State for Logo Source Management
  // logoSourceType: 'file' or 'url'
  const [logoSourceType, setLogoSourceType] = useState('file');
  // Stores the actual file object (for upload) or the URL string
  const [logoSourceValue, setLogoSourceValue] = useState(null);

  // Handlers for Logo Source
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoSourceValue(file);
    } else {
      setLogoSourceValue(null);
    }
  };

  // Helper function to determine the current display value for the label/placeholder
  const getLogoDisplayInfo = () => {
    if (!logoSourceValue) return 'No logo set.';
    if (typeof logoSourceValue === 'string' && logoSourceValue.length > 0) {
      return `URL: ${logoSourceValue.substring(0, 30)}...`;
    }
    // Assuming it's a File object if not string/null
    return `File selected (${logoSourceValue.name || 'file'})`;
  };

  return (
    <>
      {/* App Settings Section */}
      <section className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold text-black mb-6 border-b pb-2">
          ⚙️ Application Settings
        </h2>

        {/* Banner Configuration */}
        <div className="mb-8 p-6  rounded-lg border border-black-200/50">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            Banner Customization{' '}
            <span className="ml-2 text-sm text-green-600">(App Setting)</span>
          </h3>

          {/* Banner Text */}
          <div className="mb-5">
            <label
              htmlFor="bannerText"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Banner Headline Text
            </label>
            <input
              id="bannerText"
              type="text"
              placeholder="Enter new banner headline (e.g., Mobile Device Inventory)"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150"
            />
          </div>

          {/* Banner Logo */}
          <div className="mb-5">
            <label
              htmlFor="bannerLogo"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Banner Logo Image Source
            </label>

            {/* Toggle Button */}
            <div className="flex items-center space-x-4 mb-3">
              <button
                type="button"
                onClick={() => setLogoSourceType('file')}
                className={`py-2 px-4 text-sm font-medium rounded-lg transition duration-150 ${
                  logoSourceType === 'file'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setLogoSourceType('url')}
                className={`py-2 px-4 text-sm font-medium rounded-lg transition duration-150 ${
                  logoSourceType === 'url'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                }`}
              >
                Use URL Link
              </button>
            </div>

            {/* Conditional Input Rendering */}
            <div className="mt-4">
              {logoSourceType === 'file' ? (
                // File Upload UI
                <div>
                  <input
                    id="bannerLogo"
                    onChange={handleFileChange}
                    type="file"
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-100 file:text-green-700 hover:file:bg-green-200 cursor-pointer"
                  />
                </div>
              ) : (
                // URL Input UI
                <div>
                  <input
                    id="bannerLogoUrl"
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={logoSourceValue || ''}
                    onChange={(e) => {
                      setLogoSourceValue(e.target.value);
                    }}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 transition duration-150"
                  />
                </div>
              )}
            </div>

            {/* Display Info */}
            <p className="mt-4 text-sm text-gray-600">
              Current Logo Source:{' '}
              <span className="font-medium">{getLogoDisplayInfo()}</span>
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {logoSourceType === 'file'
                ? 'Upload a new logo image (PNG/JPG).'
                : 'Enter the direct URL to your logo image.'}
            </p>
          </div>
        </div>

        {/* List View Preference */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Display Preferences
          </h3>
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <label
              htmlFor="listViewPreference"
              className="text-base font-medium text-gray-700 cursor-pointer"
            >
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
            className="w-full py-3 px-4 bg-green-700 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Save App Settings
          </button>
        </div>
      </section>
    </>
  );
};

export const header = 'App Settings';

export default AppSettings;
