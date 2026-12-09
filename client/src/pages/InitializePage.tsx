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
  const navigate = useNavigate();

  useEffect(() => {}, []);

  const renderInitPage = () => {
    console.log('setup init page hit');

    return (
      <>
        <div className="flex mx-auto ml-120">
          <h1 className="flex mt-20 text-4xl">Setup</h1>
          <p className="flex">Create an admin account</p>
          <Form className="mt-20 flex w-96 flex-col gap-4">
            <TextField
              isRequired
              name="email"
              type="email"
              validate={(value) => {
                if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
                  return 'Please enter a valid email address';
                }
                return null;
              }}
            >
              <Label>Email</Label>
              <Input placeholder="john@example.com" />
              <FieldError />
            </TextField>
            <TextField
              isRequired
              minLength={8}
              name="password"
              type="password"
              validate={(value) => {
                if (value.length < 8) {
                  return 'Password must be at least 8 characters';
                }
                if (!/[A-Z]/.test(value)) {
                  return 'Password must contain at least one uppercase letter';
                }
                if (!/[0-9]/.test(value)) {
                  return 'Password must contain at least one number';
                }
                return null;
              }}
            >
              <Label>Password</Label>
              <Input placeholder="Enter your password" />
              <Description>
                Must be at least 8 characters with 1 uppercase and 1 number
              </Description>
              <FieldError />
            </TextField>
            <div className="flex gap-2">
              <Button type="submit">Submit</Button>
              <Button type="reset" variant="secondary">
                Reset
              </Button>
            </div>
          </Form>
        </div>
      </>
    );
  };

  return renderInitPage();
};

export default InitializePage;
