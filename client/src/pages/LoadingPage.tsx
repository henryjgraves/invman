import Loading from '@/components/Loading';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ServerAPI from '@/api';

const LoadingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      try {
        const res = await ServerAPI.authCheck();
        if (res.data.authenticated) {
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('loading page failed to auth: ', error);
      }
    };
    init();
  }, []);

  return (
    <>
      <div className="flex flex-col items-center justify-center pt-50">
        <Loading />
      </div>
    </>
  );
};

export default LoadingPage;
