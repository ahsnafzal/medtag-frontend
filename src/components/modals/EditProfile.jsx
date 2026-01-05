import React, { Fragment, useContext, useRef, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { Dialog, Transition } from "@headlessui/react";
import axios from "axios";
import GlobalContext from "../../context/GlobalContext";
import { getAccessToken } from "../../storage/storage";
import { ButtonLoader1 } from "../shared/ButtonLoaders";

function EditProfile(props) {
    const token = getAccessToken();
    const BASE_URL = process.env.REACT_APP_BASE_URL;
    const { setUpdateResponse } = useContext(GlobalContext);
    const [loading, setLoading] = useState(false);
    const cancelButtonRef = useRef(null);

    const handleClose = () => {
        props.setIsOpenModal(false);
    };

    const handleConfirmDelete = async () => {
        setLoading(true);
        await axios
            .delete(`${BASE_URL}${props.url}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then((response) => {
                props.setIsOpenModal(!props.isOpenModal);
                setUpdateResponse(true);
                setLoading(false);
                handleClose();
            })
            .catch((error) => {
                setLoading(false);
            });
    };

    return (
        <Transition.Root show={props.isOpenModal} as={Fragment}>
            <Dialog
                as="div"
                className="relative z-50"
                initialFocus={cancelButtonRef}
                onClose={handleClose}
            >
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center sm:p-4 xs:p-1 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-lg bg-[#fff]  text-left shadow-xl transition-all 2xl:w-[500px] lg:w-[500px] xs:w-full h-auto xs:mx-2 md:p-6 xs:p-3">
                                <div className="absolute top-[10px] right-[10px] cursor-pointer">
                                    <AiOutlineClose onClick={handleClose} />
                                </div>
                                <div className="flex flex-col ">
                                    <h1 className="2xl:text-[28px] font-[600] lg:text-[24px] font-roboto text-center">
                                        Delete Account
                                    </h1>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
export default EditProfile;
