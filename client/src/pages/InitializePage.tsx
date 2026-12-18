// The page to be rendered when setting up the app
//
// - Create first admin account
// - Initial settings
// - dump to login screen after
//

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Description,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from '@heroui/react';

import ServerAPI from '@/api';
import type { Config } from '@/types';
import { useConfig } from '@/hooks/useConfig';
import { useAuth } from '@/hooks/useAuth';
import clientSideConfig from '../../config.json';

const InitializePage = () => {
  const { init, setInit, setConfig } = useConfig();
  const [configStage, setConfigStage] = useState('welcome');
  // User setup states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // Config setup states
  const [bannerText, setBannerText] = useState('Inventory Manager');
  const [logoToggle, setLogoToggle] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoLink, setLogoLink] = useState('');

  const navigate = useNavigate();

  const handleConfigSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    console.log('Submitting configuration...');

    // API call to save config (bannerText, logoFile, etc.)
    // await ServerAPI.saveConfig({ bannerText, logoFile });

    console.log(logoFile);
    console.log(bannerText);

    const configObject: Config = {
      logoFile,
      bannerText,
    };

    const result = await ServerAPI.submitConfig(configObject);
    console.log(result.data);
    if (result) {
      console.log('logoPath: ', result.data.logoPath);
      if (result.data.logoPath === './uploads/images/undefined')
        result.data.logoPath = clientSideConfig.logoPath;
      setConfig(result.data);
      setConfigStage('user');
    }
  };

  const handleUserSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();

    // get state and send api req
    const user = {
      username,
      password,
      role: 'admin',
    };

    if (username == '') console.log('Attempting to create user:', user);
    const result = await ServerAPI.createInitialUser(user);
    if (result) {
      // user creation success
      console.log('User created successfully');
      // Transition to config stage or next step
      setInit(true);
      setConfigStage('complete');
    } else {
      // failureeeee
      console.error('Failed to create user');
    }
  };

  const renderWelcomeSplash = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8">
        <img
          className="pt-40 pb-10"
          height="100"
          width="100"
          src="./public/logo.png"
        />
        <div className="text-center mb-120">
          <h1 className="text-4xl font-bold text-gray-900">Welcome!</h1>
          <p className="mt-2 pb-10 text-lg text-gray-600">
            Lets go through a bit of setup.
          </p>
          <Button onClick={() => setConfigStage('config')}>Continue</Button>
        </div>
      </div>
    );
  };

  const renderAppConfigInit = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">
            Configure Application
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Customize your application's appearance and settings.
          </p>
          <p className="mt-2 text-gray-600">
            You can change these later in the settings page
          </p>
        </div>

        <Form className="w-full max-w-xl flex flex-col gap-8 p-8 border rounded-xl shadow-lg bg-white">
          {/* Banner Text Field */}
          <div>
            <Label aria-label="Banner Text" htmlFor="bannerText">
              Banner Text
            </Label>
            <TextField
              id="bannerText"
              name="bannerText"
              type="text"
              value={bannerText}
              onChange={(value) => setBannerText(value)}
            >
              <Input />
              <Description className="text-sm text-gray-500 mt-2">
                This text will replace "Inventory Manager" in the top banner.
              </Description>
              <FieldError />
            </TextField>
          </div>

          {/* Logo Upload Field */}
          {logoToggle ? (
            <div>
              <TextField>
                <Label htmlFor="logoUpload">
                  Logo Image <text className="text-gray-500">(optional)</text>
                </Label>
                <Input
                  id="logoUpload"
                  type="file"
                  onChange={(e) => {
                    const file = e.target.files ? e.target.files[0] : null;
                    setLogoFile(file);
                    console.log(file);
                  }}
                  className="cursor-pointer p-2 border rounded-md bg-gray-50 hover:bg-gray-100"
                />
                {logoFile && (
                  <p className="text-sm text-green-600 mt-1">
                    Selected file: {logoFile.name}
                  </p>
                )}

                <Description className="text-sm text-gray-500 mt-2">
                  Use your company/org logo (PNG recommended).
                </Description>
                <FieldError />
              </TextField>
            </div>
          ) : (
            <div>
              <Label htmlFor="logoLink">
                Logo Image <text className="text-gray-500">(optional)</text>
              </Label>

              <TextField
                id="logoLink"
                name="logoLink"
                type="text"
                value={logoLink}
                onChange={(value) => setLogoLink(value)}
                placeholder="Provide a link to an image"
              >
                <Input />
                <Description className="text-sm text-gray-500 mt-2">
                  Use your company/org logo (PNG recommended)
                </Description>
              </TextField>
            </div>
          )}
          {/* Buttons */}
          <center>
            <Button onClick={() => setLogoToggle(!logoToggle)}>
              {logoToggle ? 'Use An Image Link Instead' : 'Or File Upload'}
            </Button>
          </center>
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="w-full"
              onClick={(e) => handleConfigSubmit(e)}
            >
              Save and Continue
            </Button>
            <Button
              type="submit"
              className="w-full"
              variant="secondary"
              onClick={() => setConfigStage('user')}
            >
              Skip
            </Button>
          </div>
        </Form>
      </div>
    );
  };

  const renderUserInit = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">User Setup</h1>
          <p className="mt-2 text-lg text-gray-600">
            Create the first admin account for the application.
          </p>
        </div>

        <Form className="w-full max-w-md flex flex-col gap-6 p-8 border rounded-xl shadow-lg bg-white">
          {/* Username Field */}
          <TextField
            isRequired
            name="username"
            type="text"
            onChange={(value) => setUsername(value)}
            validate={(value) => {
              if (!value || value.trim().length < 3) {
                return 'Username must be at least 3 characters.';
              }
              return null;
            }}
          >
            <Label>Username</Label>
            <Input placeholder="Enter desired username" />
            <FieldError />
          </TextField>

          {/* Password Field */}
          <TextField
            isRequired
            minLength={8}
            name="password"
            type="password"
            value={password}
            onChange={(value) => setPassword(value)}
            validate={(value) => {
              if (!value) return 'Password is required.';
              if (value.length < 8) {
                return 'Password must be at least 8 characters.';
              }
              if (!/[A-Z]/.test(value)) {
                return 'Password must contain at least one uppercase letter.';
              }
              if (!/[0-9]/.test(value)) {
                return 'Password must contain at least one number.';
              }
              return null;
            }}
          >
            <Label>Password</Label>
            <Input placeholder="Enter your password" />
            <Description className="text-sm text-gray-500">
              Must be at least 8 characters, contain 1 uppercase letter, and 1
              number.
            </Description>
            <FieldError />
          </TextField>

          {/* Confirm Password Field */}
          <TextField
            isRequired
            name="confirmPassword"
            type="password"
            onChange={(value) => setConfirmPassword(value)}
            validate={(value) => {
              // Assuming 'password' value is available in the form state/context for comparison.
              if (!value) return 'Confirm password is required.';
              if (password !== confirmPassword) return 'Passwords must match!';
              return null; // Actual comparison logic needs form state access
            }}
          >
            <Label>Confirm Password</Label>
            <Input placeholder="Confirm your password" />
            <FieldError />
          </TextField>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="w-full"
              onClick={(e) => handleUserSubmit(e)}
            >
              Create Admin Account
            </Button>
            <Button
              type="reset"
              variant="secondary"
              className="w-full"
              onClick={(e) => {
                e.preventDefault();
                setConfigStage('config');
              }}
            >
              Back
            </Button>
          </div>
        </Form>
      </div>
    );
  };

  const renderCompletion = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Thats it!</h1>
          <p className="mt-2 pb-10 text-lg text-gray-600">
            Click here to continue to the login page.
          </p>
          <Button
            onClick={() => {
              navigate('/login');
            }}
          >
            Continue
          </Button>
        </div>
      </div>
    );
  };

  if (configStage === 'welcome') {
    return renderWelcomeSplash();
  } else if (configStage === 'user') {
    return renderUserInit();
  } else if (configStage === 'config') {
    return renderAppConfigInit();
  } else if (configStage === 'complete') {
    return renderCompletion();
  }
};

export default InitializePage;
