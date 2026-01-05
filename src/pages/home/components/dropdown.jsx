import { useState } from "react";
import { ChevronDown, User, Settings } from "lucide-react";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import GlobalContext from "../../../context/GlobalContext";
import Cookies from "js-cookie";

function Dropdown() {
    const { userInfo } = useContext(GlobalContext);
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const handleRedirect = () => {

        navigate("/plans");
    };

    const handleLogout = () => {
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        navigate("/login", { replace: true }); // ✅ Prevents going back to previous page
        window.location.reload();
    };

    return (
        <div className="relative w-48">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full bg-white border rounded-lg shadow-md p-3"
            >
                <div className="flex items-center space-x-2">

                    <span className="text-gray-700 font-medium"> {userInfo?.first_name} {userInfo?.last_name}</span>

                </div>
                <ChevronDown className="w-5 h-5 text-gray-600" />
            </button>

            {isOpen && (
                <div className="absolute left-0 w-full bg-white border rounded-lg shadow-lg mt-2">
                    <button
                        onClick={() => navigate("/profile")}
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100 w-full text-left"
                    >
                        Profile
                    </button>
                    <a
                        href="#"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                    >
                        <Settings className="w-5 h-5 mr-2" />
                        Settings
                    </a>

                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-200">
                        Logout
                    </button>

                    <div className="bg-green-100 p-4 rounded-lg mt-4 text-center">
                        <p className="text-green-700 font-medium">Upgrade Your Plan.</p>
                        <a href="#" className="text-green-500 underline text-sm">
                            Find out here
                        </a>
                        <button onClick={handleRedirect} className="mt-2 bg-green-600 text-white w-full py-2 rounded-lg hover:bg-green-700">
                            Get Pro Now
                        </button>
                    </div>
                </div>
            )}


        </div>
    );
}


export default Dropdown;