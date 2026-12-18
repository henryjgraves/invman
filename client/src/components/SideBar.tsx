import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

interface Component {
  title: string;
  jsx: HTMLElement;
  state: boolean;
  setState: Dispatch<SetStateAction<boolean>>;
}

const SideBar = ({ elements }: any) => {
  const components: Array<Component> = [];

  for (let [key, value] of Object.entries(elements)) {
    const [visible, setVisible] = useState(false);
    components.push({
      title: key,
      jsx: elements[key],
      state: visible,
      setState: setVisible,
    });
  }

  useEffect(() => {
    const init = () => {
      if (components.length) {
        components[0].setState(true);
      }
    };
    init();
  }, []);

  const clearAllState = () => {
    components.map((component) => {
      component.setState(false);
    });
  };

  const catchState = () => {
    const stateCatch = components.map((component) => {
      if (component.state) {
        return true;
      } else {
        return false;
      }
    });
    console.log('stateCatch: ', stateCatch);
    for (let state in stateCatch) {
      console.log(state);

      if (!state) {
        components[0].setState(true);
        // need to re-render
      }
    }
  };

  const renderSideBarList = () => {
    return components.map((component) => {
      const classString = component.state ? 'bg-blue-500 text-white' : '';
      return (
        <div className="flex flex-col">
          <button
            onClick={() => {
              clearAllState();
              component.setState(!component.state);
              catchState();
            }}
            className={
              'hover:cursor-pointer border m-2 p-2 bg-blue-100 rounded-lg ' +
              classString
            }
          >
            <p>{component.title}</p>
          </button>
        </div>
      );
    });
  };

  const stateReport = () => {
    components.map((component) => {
      console.log(component.title, component.state);
    });
  };

  const renderComponents = () => {
    stateReport();
    return components.map((component) => {
      return <div>{component.state ? component.jsx : <></>}</div>;
    });
  };

  return (
    <div className="">
      <div className="flex flex-col">{renderSideBarList()}</div>
      <div className="animate-fade-in">{renderComponents()}</div>
    </div>
  );
};

export default SideBar;
