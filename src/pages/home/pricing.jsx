import { useState } from "react";
import { Switch } from "@headlessui/react";
import { useContext } from "react";
import GlobalContext from "../../context/GlobalContext";

export default function PricingPlans() {
    const [isYearly, setIsYearly] = useState(false);
    const { userInfo } = useContext(GlobalContext);

    const plans = [
        { name: "Basic", price: 8, color: "bg-green-100 text-green-800" },
        { name: "Standard", price: 12, color: "bg-green-200 text-green-900" },
        { name: "Plus", price: 24, color: "bg-green-400 text-white" },
        { name: "Pro", price: 49, color: "bg-green-700 text-white" },
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col items-center py-10 px-4">
            {/* Header */}
            <div className="w-full max-w-6xl flex justify-between items-center p-4">
                <h1 className="text-2xl md:text-3xl font-bold text-green-700">MedTag</h1>
                <div className="flex items-center space-x-3">
                    <p className="text-gray-700 text-sm md:text-base">Help</p>
                    <div className="relative w-8 h-8 md:w-10 md:h-10 bg-gray-300 rounded-full overflow-hidden">
                        <span className="absolute inset-0 flex items-center justify-center text-white bg-green-600 rounded-full">
                            {userInfo?.first_name?.[0]}
                        </span>
                    </div>
                </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl md:text-3xl font-bold text-green-700 mt-6 text-center">
                Choose your plan
            </h2>

            {/* Toggle Switch */}
            <div className="flex items-center mt-4 bg-gray-200 p-2 rounded-lg shadow-md">
                <span className="mr-2 text-gray-800 font-medium text-sm md:text-base">Monthly</span>
                <Switch
                    checked={isYearly}
                    onChange={setIsYearly}
                    className={`${isYearly ? "bg-green-600" : "bg-gray-400"} relative inline-flex h-6 w-11 items-center rounded-full`}
                >
                    <span
                        className={`${isYearly ? "translate-x-6" : "translate-x-1"} inline-block h-4 w-4 transform rounded-full bg-white transition`}
                    />
                </Switch>
                <span className="ml-2 text-gray-800 font-medium text-sm md:text-base">Yearly</span>
            </div>

            {/* Pricing Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-10 w-full max-w-6xl">
                {plans.map((plan, index) => (
                    <div
                        key={index}
                        className={`p-8 md:p-10 rounded-2xl shadow-lg text-center w-full sm:w-72 md:h-80 flex flex-col justify-between ${plan.color}`}
                    >
                        <h3 className="text-xl md:text-2xl font-bold">{plan.name}</h3>
                        <p className="text-3xl md:text-4xl font-extrabold">
                            ${isYearly ? plan.price * 10 : plan.price}
                            <span className="text-lg font-medium"> /month</span>
                        </p>
                        <ul className="mt-4 space-y-2 md:space-y-3 text-sm md:text-base">
                            <li className="flex items-center justify-center space-x-2">✅ Access to all basic features</li>
                            <li className="flex items-center justify-center space-x-2">✅ Discounts</li>
                        </ul>
                        <button
                            className={`mt-4 md:mt-6 px-4 md:px-6 py-2 md:py-3 rounded-lg text-sm md:text-lg font-semibold transition ${index === 3
                                ? "bg-white text-green-700 hover:bg-gray-100"
                                : "bg-green-600 text-white hover:bg-green-700"
                                }`}
                        >
                            Choose Plan
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
