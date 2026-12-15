import Navigator from '../components/Navigator.jsx';
import Card from '../components/Card.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';

const Dashboard = () => {
  //   const { isAuthenticated } = useAuth();
  //   const navigate = useNavigate();
  //   useEffect(() => {
  //     if (!isAuthenticated) navigate('/login');
  //   }, [navigate, isAuthenticated]);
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
        <Card route={'#'} title="Orders" content="">
          View and manage orders. <br />
          (Under Development)
        </Card>
        <Card route={'#'} title="Settings" content="">
          Manage your account settings and preferences. <br /> (Under
          Development)
        </Card>

        <Card route={'#'} title="Suppliers">
          Under Development
        </Card>
        {/* <Card route={"#"} title="Reports">Under Development</Card>
                <Card route={"#"} title="Support">Under Development</Card>
                <Card route={"#"} title="Notifications">Under Development</Card>
                <Card route={"#"} title="Calendar">Under Development</Card>
                <Card route={"#"} title="Messages">Under Development</Card> */}
      </div>
    </>
  );
};

export default Dashboard;
