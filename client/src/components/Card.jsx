import { Link } from 'react-router-dom';

const Card = ({ children, title, route, className, ...rest }) => {
  // style prop is used to add additional styles to the card, such as making it larger or smaller
  // it is an object that is spread into the className of the card, allowing for easy customization of the card's appearance

  if (!className) {
    className =
      'active:bg-gray-200 \
        hover:bg-gray-200  \
        hover:cursor-pointer  \
        bg-gray-100 rounded-lg  \
        shadow-md p-4 \
        mb-4 h-60';
  }

  return (
    <Link to={route}>
      <div className={className} {...rest}>
        <h3 className="text-lg font-bold mb-2 ">{title}</h3>
        {children}
      </div>
    </Link>
  );
};

export default Card;
