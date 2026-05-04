// A component used to show a navbar with links to relevant pages
import { useNavigate } from "react-router-dom";

const Navigator = () => {
    const navigate = useNavigate();


    return (
        <nav className="w-full h-16 bg-gray-800 flex items-center justify-center">
            <a onClick={() => navigate("/dashboard")} className="text-white text-lg font-bold mx-4 hover:text-gray-300">Dashboard</a>
            <a onClick={() => navigate("/inventory")} className="text-white text-lg font-bold mx-4 hover:text-gray-300">Inventory</a>
            <a onClick={() => navigate("#")} className="text-white text-lg font-bold mx-4 hover:text-gray-300">Orders</a>
        </nav>
    );
}

export default Navigator;