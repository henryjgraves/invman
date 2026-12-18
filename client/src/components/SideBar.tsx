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
    return active === key ? 'font-bold bg-blue-400 text-white' : '';
  };

  return (
    <div className="flex gap-4">
      {/* Tab buttons */}
      <nav className="w-48 space-y-0">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={
              'hover:cursor-pointer border p-2 bg-blue-100 w-full ' +
              buttonClasses(key)
            }
          >
            {'> ' + key}
          </button>
        ))}
      </nav>

      {/* Content: render only the active child */}
      <div className="flex-1">{elements[active]}</div>
    </div>
  );
};

export default SideBar;
