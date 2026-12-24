import ReactDOM from 'react-dom';
import Button from '@/components/Button';
import { useEffect } from 'react';

const Modal = ({ onClick, children, actionBar }) => {
  useEffect(() => {
    document.body.classList.add('overflow-hidden');
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, []);

  return ReactDOM.createPortal(
    <div>
      <div
        onClick={onClick}
        className="fixed inset-0 bg-black opacity-80"
      ></div>
      {/* Centered the modal using top-1/2, left-1/2, and transform for accurate centering */}
      <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 p-10 bg-white rounded-4xl max-h-[90vh] flex flex-col">
        {/* This container will grow to fill space between padding and action bar, and handle scrolling */}
        <div className="flex flex-col justify-between w-full overflow-y-auto m-5 flex-grow">
          {children}
        </div>
        <div className="flex justify-begining border-t">{actionBar}</div>
      </div>
    </div>,

    document.querySelector('.modal-container'),
  );
};

export default Modal;
