import ReactDOM from 'react-dom';
import Button from './Button';
import { useEffect } from 'react';

const Modal = ({ onClick, children, actionBar }) => {
    useEffect(() => {
        document.body.classList.add('overflow-hidden');
        return () => {
            document.body.classList.remove('overflow-hidden');
        }
    }, []);

    return ReactDOM.createPortal(
        <div>
            <div onClick={onClick} className="fixed inset-0 bg-black opacity-80"></div>
            <div className="fixed inset-30 ml-10 mr-10 p-10 bg-white rounded-4xl">
                <div className="flex flex-col justify-between h-full w-full overflow-scroll">
                    {children}
                    <div className="flex justify-begining pt-10 border-t">
                        {actionBar}
                    </div>
                </div>
            </div>
        </div>,

        document.querySelector('.modal-container')
    );
}

export default Modal;