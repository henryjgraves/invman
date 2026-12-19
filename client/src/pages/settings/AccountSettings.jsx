import { useContext, useEffect, useState } from 'react';
import Navigator from '../../components/Navigator.jsx';
import { AiOutlineLoading } from 'react-icons/ai';
import { IoMdCheckmark } from 'react-icons/io';
import ServerAPI from '@/api';
import { useAuth } from '@/hooks/auth';

const AccountSettings = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [inputClass, setInputClass] = useState('');

  const [passwordMatch, setPasswordMatch] = useState('none');

  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);

  // State for Display Preferences (Moved from AppSettings)
  const [currentInventoryView, setCurrentInventoryView] = useState('list');

  const { user } = useAuth();

  const inputErrorClass =
    'bg-red-200 border-red-500 border-2 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  const inputConfirmClass =
    'bg-green-200 border-green-500 border-2 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  const inputGeneralClass =
    'w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  useEffect(() => {
    const init = () => {
      inputClassChoice();
      console.log(user);
    };
    init();
  });

  const inputClassChoice = () => {
    if (passwordMatch === 'true') {
      setInputClass(inputConfirmClass);
    } else if (passwordMatch === 'false') {
      setInputClass(inputErrorClass);
    } else {
      setInputClass(inputGeneralClass);
    }
  };

  const getValidationClassColor = () => {
    if (passwordMatch === 'true') {
      return ' text-green-500 ';
    } else if (passwordMatch === 'false') {
      return ' text-red-500 ';
    } else {
      return ' text-black ';
    }
  };

  const renderPasswordMatchJSX = () => {
    const passwordMatchText = () => {
      if (passwordMatch === 'true') {
        return 'Passwords match!';
      } else if (passwordMatch === 'false') {
        return 'Passwords must match!';
      } else {
        return '';
      }
    };
    let classes = getValidationClassColor() + ' ';
    return <div className={classes + 'pl-2'}>{passwordMatchText()}</div>;
  };

  const checkPasswordMatch = () => {
    if (newPassword !== confirmNewPassword) {
      setPasswordMatch('false');
    } else if (
      newPassword === confirmNewPassword &&
      newPassword !== '' &&
      confirmNewPassword !== '' // Fixed typo: was checking against 'confirmPassword' which is undefined
    ) {
      setPasswordMatch('true');
    } else if (newPassword === '' && confirmNewPassword === '') {
      setPasswordMatch('none');
    } else {
      setPasswordMatch('none');
    }
  };

  const changePassword = async () => {
    const userConfig = {
      username: user.username,
      password: currentPassword,
    };

    const validate = await ServerAPI.validatePassword(userConfig);
    console.log('validate: ', validate);
    if (validate.data === false) return false;

    const userUpdateConfig = {
      username: user.username,
      password: newPassword,
    };

    const change = await ServerAPI.updateUser(userUpdateConfig);
    console.log('change: ', change);
    if (change.status === 201) {
      return true;
    }
    return false;
  };

  const handlePasswordChange = async () => {
    try {
      if (passwordMatch !== 'true') {
        console.log('PASSWORD MISSMATCH');
      } else {
        console.log('changing password!');
        setSubmittingPassword(true);

        if (await changePassword()) {
          setSubmittingPassword(false);
          setPasswordChangeSuccess(true);
        } // uses current state
        else {
          alert('error!');
          setSubmittingPassword(false);
          setPasswordChangeSuccess(false);
        }

        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setPasswordMatch('none');

        await new Promise((resolve) => setTimeout(resolve, 2000));
        setPasswordChangeSuccess(false);
      }
    } catch (error) {
      console.error('Error changing password: ', error);
    }
  };

  // Handler for saving App Settings (Moved from AppSettings component)
  const handleSaveAppSettings = async () => {
    // Mocking the logic structure from AppSettings.jsx to make this section functional

    let preferencesPackage = {
      inventoryView: currentInventoryView,
    };

    const userConfigPackage = {
      username: user.username,
      preferences: preferencesPackage,
      role: user.role,
    };

    console.log(currentInventoryView);
    console.log(userConfigPackage);

    const userResult = await ServerAPI.updateUser(userConfigPackage);
    if (userResult) {
      alert('Settings saved successfully!');
    }
  };

  return (
    <>
      {/* Header */}

      {/* User Settings Section */}
      <section className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 border-b pb-2">
          👤 Your Account
        </h2>

        {/* Display Preferences Section (Moved from AppSettings) */}
        <div className="space-y-6 pb-8 border-b mb-10">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Display Preferences
          </h3>
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <label className="block text-base font-medium text-gray-700 mb-3">
              View Layout:{' '}
              {currentInventoryView === 'list' ? 'List View' : 'Grid View'}
            </label>

            {/* Radio Button Style Controls */}
            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => {
                  setCurrentInventoryView('list');
                  handleSaveAppSettings();
                }}
                className={`hover:cursor-pointer py-2 px-6 text-base font-medium rounded-lg transition duration-150 ${
                  currentInventoryView === 'list'
                    ? 'bg-green-700 text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 border border-gray-300'
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => {
                  setCurrentInventoryView('grid');
                  handleSaveAppSettings();
                }}
                className={`hover:cursor-pointer py-2 px-6 text-base font-medium rounded-lg transition duration-150 ${
                  currentInventoryView === 'grid'
                    ? 'bg-green-700 text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 border border-gray-300'
                }`}
              >
                Grid
              </button>
            </div>
          </div>
        </div>

        {/* Password Change Form */}
        <div className="space-y-6">
          <h3 className="text-xl font-semibold ">Change Password</h3>
          <p className="text-sm text-gray-500">
            Enter your current password and a new password to update your
            credentials.
          </p>

          {/* Form Group: Current Password */}
          <div>
            <label
              htmlFor="currentPassword"
              className="block text-sm font-medium mb-1"
            >
              Current Password
            </label>
            <input
              value={currentPassword}
              onChange={(event) => {
                setCurrentPassword(event.target.value);
              }}
              id="currentPassword"
              type="password"
              placeholder="Enter current password"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
            />
          </div>

          {/* Form Group: New Password */}
          <div>
            <label
              htmlFor="newPassword"
              className={
                'block text-sm font-medium mb-1' + getValidationClassColor()
              }
            >
              New Password
            </label>
            <input
              value={newPassword}
              onChange={(event) => {
                setNewPassword(event.target.value);
              }}
              onBlur={() => {
                if (passwordMatch !== 'none') {
                  checkPasswordMatch();
                }
              }}
              id="newPassword"
              type="password"
              placeholder="Enter new password"
              className={inputClass}
            />
          </div>

          {/* Form Group: Confirm New Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className={
                'block text-sm font-medium mb-1' + getValidationClassColor()
              }
            >
              Confirm New Password
            </label>
            <input
              value={confirmNewPassword}
              onChange={(event) => {
                setConfirmNewPassword(event.target.value);
              }}
              onBlur={() => {
                checkPasswordMatch();
              }}
              id="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              className={inputClass}
            />
            {renderPasswordMatchJSX()}
          </div>

          <button
            type="submit"
            onClick={() => handlePasswordChange()}
            className="w-full py-3 px-4 bg-green-700 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 hover:cursor-pointer transition duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <center>
              <div className="flex flex-col justify-center">
                <div className="">
                  {submittingPassword ? (
                    <AiOutlineLoading className="animate-spin" />
                  ) : (
                    <></>
                  )}
                  {passwordChangeSuccess ? <IoMdCheckmark /> : <></>}
                </div>
                <p className="pl-2">
                  {passwordChangeSuccess && !submittingPassword
                    ? 'Password Updated'
                    : 'Update Password'}
                </p>
              </div>
            </center>
          </button>
        </div>
      </section>
    </>
  );
};

export default AccountSettings;
