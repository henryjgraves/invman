import Button from '../components/Button';
import { useNavigate } from 'react-router-dom';

const Request = () => {
  const navigate = useNavigate();
  return (
    <>
      {/* <div className="w-full h-screen flex items-center justify-center">
                <div className="w-96 p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-2xl font-bold mb-4">Request Access</h2>
                    <p className="text-lg mb-4">To request access to the Inventory Manager, please contact your administrator or send an email to support@inventorymanager.com</p>
                </div>
            </div> */}
      {/* build a form that takes a users email and reason for request */}
      <div className="w-full h-screen flex items-center justify-center">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="w-full max-w-md mx-auto p-6 bg-white rounded-lg shadow-md"
        >
          <h2 className="text-2xl font-bold mb-4">Request Access</h2>
          <p className="text-lg mb-4">
            To request access to the Inventory Manager, please fill out the form
            below and submit your request. An administrator will review your
            request and get back to you as soon as possible.
          </p>
          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-lg font-medium text-gray-700"
            >
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-4">
            <label
              htmlFor="reason"
              className="block text-lg font-medium text-gray-700"
            >
              Reason for Request
            </label>
            <textarea
              id="reason"
              rows="4"
              className="w-full mt-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>
          <div className="flex flex-row">
            <Button
              primary
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Submit Request
            </Button>
            <Button
              onClick={() => {
                navigate('/login');
              }}
              secondary
              className="ml-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              Back
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Request;
