import React, { useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import GlobalContext from "../../context/GlobalContext";
import { removeAccessToken, removeRefreshToken } from "../../storage/storage";
import { MdOutlineClose, MdOutlineLogout } from "react-icons/md";
import { RadiologistRoutes, PatientRoutes } from "../../static-data/Routes";

function Sidebar({ toggleSidebar }) {
  const { userInfo } = useContext(GlobalContext);
  const [routes, setRoutes] = useState(null);

  useEffect(() => {
    if (userInfo?.role?.role === "Patient") {
      setRoutes(PatientRoutes);
    } else {
      setRoutes(RadiologistRoutes);
    }
  }, [userInfo]);

  const handleLogout = () => {
    removeAccessToken();
    removeRefreshToken();
    window.location.href = "/";
  };

  const location = useLocation();
  const isSettingsActive = location.pathname.startsWith("/settings");

  return (
    <div className="w-full bg-secondary py-6 px-4 h-full flex flex-col justify-between relative rounded-[30px]">
      <div className="lg:hidden flex absolute top-2 right-2">
        <MdOutlineClose
          onClick={toggleSidebar}
          className="text-[30px] text-[#788BA5] hover:text-primary cursor-pointer"
        />
      </div>

      <div>
        <Link to="/">
          <img src="/assets/logo/logo.png" alt="Charite" />
        </Link>
        <div className="flex flex-col gap-2 mt-6">
          {routes?.map((item, index) => (
            <div key={index}>
              <NavLink
                to={item.path}
                className={`${
                  isSettingsActive &&
                  item.name === "Settings" &&
                  "bg-primary text-white"
                } flex items-center gap-2 px-5 py-3 rounded-[30px] text-[#788BA5] text-[16px] font-[500] leading-4 cursor-pointer hover:bg-primary hover:text-white`}
              >
                {item.icon}
                <p>{item.name}</p>
              </NavLink>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t-[1px] border-[#CBD1E1] w-full flex items-center justify-between py-2">
        <div className="flex items-center gap-2">
          {userInfo?.profile_avatar ? (
            <img
              className="rounded-full w-[45px] h-[45px] object-cover"
              src={`${userInfo?.profile_avatar}`}
              alt=""
            />
          ) : (
            <svg
              className="w-[45px] h-[45px] text-gray-200 dark:text-gray-700"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 0a10 10 0 1 0 10 10A10.011 10.011 0 0 0 10 0Zm0 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm0 13a8.949 8.949 0 0 1-4.951-1.488A3.987 3.987 0 0 1 9 13h2a3.987 3.987 0 0 1 3.951 3.512A8.949 8.949 0 0 1 10 18Z" />
            </svg>
          )}
          <div>
            <h1 className="font-[600] text-[18px] text-[#1B1E27]">
              {userInfo?.full_name}
            </h1>
            <p className="font-[400] text-[14px] text-[#1B1E27]">
              {userInfo?.role?.role}
            </p>
          </div>
        </div>
        <div
          onClick={handleLogout}
          className="text-[16px] cursor-pointer hover:text-[#EB5757]"
        >
          <MdOutlineLogout className="text-[20px]" />
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
