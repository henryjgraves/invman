import Navigator from '../components/Navigator.jsx';
import Card from '../components/Card.jsx';
import { Link } from 'react-router-dom'

const Dashboard = () => {
    return (
        <>
            <Navigator />
            <div className="grid grid-cols-3 grid-rows-2 gap-10 m-25">
                <Link to="/inventory">
                    <Card title="Inventory" content="">
                        View and manage inventory items.
                    </Card>
                </Link>
                {/* Need to remove route from Card and create new <Link />s */}
                <Card route={"#"} title="Orders" content="">
                    View and manage orders.
                </Card>
                <Card route={"#"} title="Settings" content="">
                    Manage your account settings and preferences.
                </Card>

                <Card route={"#"} title="Suppliers" content="View and manage suppliers." />
                <Card route={"#"} title="Reports" content="View inventory reports and analytics." />
                <Card route={"#"} title="Support" content="Get help and support for using the inventory manager." />
                <Card route={"#"} title="Notifications" content="View recent notifications and alerts." />
                <Card route={"#"} title="Calendar" content="View upcoming events and deadlines." />
                <Card route={"#"} title="Messages" content="View and manage your messages and communications." />
            </div>
        </>
    )
}

export default Dashboard