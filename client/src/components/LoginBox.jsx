import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import AuthContext from "../context/AuthContext.jsx";
import Button from "./Button.jsx";

const LoginBox = () => {
    const { handleLogin, loginStatus, setCurrentPage } = useContext(AuthContext);
    const [username, setUsername] = useState('hgraves')
    const [password, setPassword] = useState('password')
    const navigate = useNavigate();

    // useEffect(() => {
    //     setCurrentPage("/login")
    // }, [setCurrentPage]);

    const handleUsernameChangeEvent = (event) => {
        setUsername(event.target.value)
    }

    const handlePasswordInputChange = (event) => {
        setPassword(event.target.value)
    }

    const handleFormSubmit = async (event) => {
        event.preventDefault()

        const response = await handleLogin(username, password);

        if (response === true) {
            setUsername('');
            setPassword('');
            // console.log("Login successful, navigating to dashboard...");
            navigate('/dashboard');
        }
    }

    let loginStatusColor = "text-red-700";

    if (loginStatus.status === 1) {
        loginStatusColor = "text-green-700";
    }

    if (loginStatus.status === 9) {
        loginStatusColor = "text-green-700";
    }

    return (
        <div className="w-full h-screen flex items-center justify-center">
            <div className="w-96 p-6 bg-white rounded-lg shadow-md">
                <h2 className="text-2xl font-bold mb-4">Login </h2><p className={`text-lg font-bold ${loginStatusColor}`}>{loginStatus.message}</p>
                <form onSubmit={handleFormSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
                            Username
                        </label>
                        <input
                            onChange={handleUsernameChangeEvent}
                            value={username}
                            type="text"
                            id="username"
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            placeholder="Enter your username"
                            autoFocus
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                            Password
                        </label>
                        <input
                            onChange={handlePasswordInputChange}
                            value={password}
                            type="password"
                            id="password"
                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                            placeholder="Enter your password"
                        />
                    </div>
                    <div className="flex flex-col justify-between">
                        <Button primary className="mb-2 text-center"
                            onClick={handleFormSubmit}
                        >
                            Login
                        </Button>
                        <Button success
                            onClick={() => {
                                setCurrentPage("/request");
                                navigate("/request");
                            }}>
                            Sign in with SSO
                        </Button>

                    </div>
                </form>
                <Button secondary className="mt-2 w-full"
                    onClick={() => {
                        setCurrentPage("/request");
                        navigate("/request");
                    }}
                >
                    Request Access
                </Button>
            </div >
        </div >

    );
}

export default LoginBox;