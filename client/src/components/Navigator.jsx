// A component used to show a navbar with links to relevant pages
import { useNavigate } from "react-router-dom";

const Navigator = () => {
  const navigate = useNavigate();

  const classes =
    "text-white text-lg font-bold mx-4 hover:text-gray-300 hover:cursor-pointer";

  return (
    <nav className="w-full h-16 bg-gray-800 pt-5">
      <center>
        <a onClick={() => navigate("/dashboard")} className={classes}>
          Dashboard
        </a>
        <a onClick={() => navigate("/inventory")} className={classes}>
          Inventory
        </a>
        <a onClick={() => navigate("#")} className={classes}>
          Orders
        </a>
      </center>
    </nav>
  );
};

export default Navigator;
