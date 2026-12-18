import { useContext, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Navigator from '../../components/Navigator.jsx';
import { AiOutlineLoading } from 'react-icons/ai';
import { IoMdCheckmark } from 'react-icons/io';

const AccountSettings = () => {
  const header = 'Account Settings';
  const { getUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [inputClass, setInputClass] = useState('');

  const [passwordMatch, setPasswordMatch] = useState('none');

  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);

  const inputErrorClass =
    'bg-red-200 border-red-500 border-2 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  const inputConfirmClass =
    'bg-green-200 border-green-500 border-2 w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  const inputGeneralClass =
    'w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150';

  useEffect(() => {
    const init = () => {
      inputClassChoice();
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
      confirmPassword !== ''
    ) {
      setPasswordMatch('true');
    } else if (newPassword === '' && confirmNewPassword === '') {
      setPasswordMatch('none');
    } else {
      setPasswordMatch('none');
    }
  };

  const handlePasswordChange = async () => {
    if (passwordMatch !== 'true') {
      console.log('PASSWORD MISSMATCH');
    } else {
      console.log('changing password!');
      setSubmittingPassword(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSubmittingPassword(false);
      setPasswordChangeSuccess(true);
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordMatch('none');

      await new Promise((resolve) => setTimeout(resolve, 2000));
      setPasswordChangeSuccess(false);
    }
  };

  return (
    <>
      {/* Header */}

      {/* User Settings Section */}
      <section className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 border-b pb-2">
          👤 User Profile Settings
        </h2>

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
            className="w-full py-3 px-4 bg-green-700 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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
                  {passwordChangeSuccess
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
