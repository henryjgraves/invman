import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction, ReactNode } from 'react';

/**
 *
 * @param param0
 * @returns
 *
 * @todo implement custom classes/styling
 */
const SideBar = ({ elements }: any) => {
  const keys = Object.keys(elements);

  // One state: which key is active. Always the same number of hooks.
  const [active, setActive] = useState(keys[0]);

  const buttonClasses = (key: string) => {
    return active === key
      ? 'font-bold bg-blue-400 hover:bg-blue-400 text-white'
      : '';
  };

  const spacer = (text?: string) => {
    return (
      <div className="border-l-2 text-left border-blue-400 p-2 w-full ">
        {text}
      </div>
    );
  };

  return (
    <div className="flex gap-4">
      {/* Tab buttons */}
      <nav className="w-48 border-top-5 border-black">
        {spacer()}
        {spacer()}
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={
              'hover:cursor-pointer hover:bg-blue-200 border-l-2 text-left border-blue-400 p-2 bg-blue-100 w-full ' +
              buttonClasses(key)
            }
          >
            {key}
          </button>
        ))}
        {spacer()}
        {spacer()}
      </nav>

      {/* Content: render only the active child */}
      <div className=" flex-1 ">{elements[active]}</div>
    </div>
  );
};

export default SideBar;
