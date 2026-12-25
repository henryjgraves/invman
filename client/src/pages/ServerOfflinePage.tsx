import { useEffect } from 'react';
import type { JSX } from 'react';
import ServerAPI from '@/api';
import { useNavigate } from 'react-router-dom';

/**
 * ServerOfflinePage component displays a user-friendly message when the client cannot connect to the server.
 * @returns {JSX.Element}
 */
const ServerOfflinePage = (): JSX.Element => {
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const online = await ServerAPI.status();
      if (online.data.healthy) {
        console.log('online');
        navigate('/');
      }
    };
    init();
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white shadow-xl rounded-lg p-8 text-center border border-yellow-200">
        <div className="text-6xl mb-6 text-yellow-500 animate-pulse">⚠️</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Server Offline
        </h1>
        <p className="text-lg text-gray-700 mb-6">
          We couldn't establish a connection with the backend service. Please
          ensure all services are running correctly within your Docker Compose
          environment.
        </p>

        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 text-sm mb-8">
          <p className="font-semibold text-yellow-700">
            Troubleshooting Steps:
          </p>
          <ul className="list-disc list-inside text-gray-600 mt-1 space-y-1">
            <li>
              Verify that all services are up using{' '}
              <code className="bg-yellow-100 p-0.5 rounded">
                docker compose ps
              </code>
              .
            </li>
            <li>
              Check the backend container logs for errors:{' '}
              <code className="bg-yellow-100 p-0.5 rounded">
                docker compose logs backend-1
              </code>
            </li>
            <li>
              Ensure required environment variables are set correctly in your
              docker-compose.yml file.
            </li>
          </ul>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="hover:cursor-pointer w-full py-2 px-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          Try Refreshing
        </button>
      </div>
    </div>
  );
};

export default ServerOfflinePage;
