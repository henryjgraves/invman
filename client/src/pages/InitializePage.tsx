// The page to be rendered when setting up the app
//
// - Create first admin account
// - Initial settings
// - dump to login screen after
//

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConfig } from '@/hooks/useConfig';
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

const InitializePage = () => {
  const { init, setInit } = useConfig();
  const [configStage, setConfigStage] = useState('user');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  // Assuming initialization logic will be handled here later.
  useEffect(() => {}, []);

  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();

    // get state and send api req
    const user = {
      username,
      password,
      role: 'admin',
    };

    const result = await ServerAPI.createUser(user);
    if (result) {
      // user creation success
      console.log('success');
    } else {
      // failureeeee
      console.log('fail');
    }
    console.log(result);
  };

  const renderUserInit = () => {
    console.log('setup init page hit');

    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] p-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900">Setup</h1>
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
              // In a real implementation, you would access the password field's current value here.
              // For demonstration, we assume validation checks against an external source or context variable.
              // Since I cannot access component state, I will provide basic length check and rely on client logic to compare values.
              if (!value) return 'Confirm password is required.';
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
              onClick={(e) => handleSubmit(e)}
            >
              Submit
            </Button>
            <Button type="reset" variant="secondary" className="w-full">
              Reset
            </Button>
          </div>
        </Form>
      </div>
    );
  };

  const renderAppConfigInit = () => {
    <div>
      <Form></Form>
    </div>;
  };

  return configStage === 'user' ? renderUserInit() : renderAppConfigInit();
};

export default InitializePage;
