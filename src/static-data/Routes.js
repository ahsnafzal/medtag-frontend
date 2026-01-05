import { IoHomeOutline } from "react-icons/io5";
import { CiImageOn } from "react-icons/ci";
import { FaRegFileAlt, FaUsers } from "react-icons/fa";
import { CiSettings } from "react-icons/ci";
// import { MdOutlineBrokenImage } from "react-icons/md";
// import { LuUsers2 } from "react-icons/lu";

export const RadiologistRoutes = [
  {
    id: 1,
    name: "Dashboard",
    path: "/",
    icon: <IoHomeOutline className="text-[20px]" />,
  },
  {
    id: 2,
    name: "Patients List",
    path: "/patients",
    icon: <FaUsers className="text-[20px]" />,
  },
  {
    id: 3,
    name: "Imaging studies",
    path: "/imaging-studies",
    icon: <CiImageOn className="text-[20px]" />,
  },
  {
    id: 4,
    name: "Reports",
    path: "/reports",
    icon: <FaRegFileAlt className="text-[20px]" />,
  },
  // {
  //   id: 5,
  //   name: "Collaboration",
  //   path: "/collaboration",
  //   icon: <LuUsers2 className="text-[20px]" />,
  // },
  {
    id: 6,
    name: "Settings",
    path: "/settings/profile",
    icon: <CiSettings className="text-[20px]" />,
  },
];

export const PatientRoutes = [
  {
    id: 1,
    name: "Dashboard",
    path: "/",
    icon: <IoHomeOutline className="text-[20px]" />,
  },
  {
    id: 2,
    name: "My Medical Images",
    path: "/my-medical-images",
    icon: <CiImageOn className="text-[20px]" />,
  },
  // {
  //   id: 3,
  //   name: "Image Analysis",
  //   path: "/image-analysis",
  //   icon: <MdOutlineBrokenImage className="text-[20px]" />,
  // },
  {
    id: 5,
    name: "Reports",
    path: "/reports",
    icon: <FaRegFileAlt className="text-[20px]" />,
  },
  {
    id: 6,
    name: "Settings",
    path: "/settings/profile",
    icon: <CiSettings className="text-[20px]" />,
  },
];
