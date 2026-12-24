import { useState, useEffect } from 'react';

const Loading = () => {
  const [loadingDots, setLoadingDots] = useState('');

  let isGrowing = true;

  useEffect(() => {
    const init = async () => {
      await computeLoadingDots(loadingDots);
    };
    init();
  }, []);

  const computeLoadingDots = async (dots: string) => {
    if (dots === '.................') {
      isGrowing = false;
    } else if (dots === '') {
      isGrowing = true;
    }

    if (isGrowing) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setLoadingDots(dots);
      computeLoadingDots((dots += '.'));
    } else {
      await new Promise((resolve) => setTimeout(resolve, 50));
      let dotsArr = dots.split('');
      dotsArr.pop();
      dots = dotsArr.join('');
      setLoadingDots(dots);
      computeLoadingDots(dots);
    }
  };

  return (
    <>
      <div className="text-2xl ">Loading</div>
      <div className="h-10 text-2xl">{loadingDots ? loadingDots : ''}</div>
      {/* <VscLoading className="text-8xl animate-spin" /> */}
    </>
  );
};

export default Loading;
