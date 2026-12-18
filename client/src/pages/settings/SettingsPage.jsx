import SideBar from '@/components/SideBar';
import Navigator from '@/components/Navigator';
import AppSettings from './AppSettings';
import AccountSettings from './AccountSettings';

const SettingsPage = () => {
  const elementMap = {
    'Account Settings': <AccountSettings />,
    'App Settings': <AppSettings />,
  };
  return (
    <>
      <Navigator />
      <div className="w-full min-h-[calc(100vh-64px)] flex items-start justify-center p-8 bg-gray-50">
        <div className="w-full max-w-3xl space-y-12">
          <header className="mb-8 border-b pb-4">
            <h1 className="text-3xl font-extrabold text-gray-900">
              Account & App Settings
            </h1>
            <p className="text-gray-600 mt-2">
              Manage your profile and customize the application experience.
            </p>
          </header>
          <SideBar elements={elementMap} />
        </div>
      </div>
    </>
  );
};

export default SettingsPage;
