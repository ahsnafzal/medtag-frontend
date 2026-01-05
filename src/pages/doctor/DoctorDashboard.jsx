import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import GlobalContext from "../../context/GlobalContext";
import useDoctorDashboard from "../../services/useDoctorDashboard"; // Import the new hook
import { removeAccessToken, removeRefreshToken } from "../../storage/storage";
import { PageLoader } from "../../components/shared/PageLoader";
import { 
  PiUsersThree, 
  PiCalendarCheck, 
  PiFirstAidKit, 
  PiSignOut, 
  PiBell, 
  PiGear,
  PiTrendUp,
  PiChartPieSlice
} from "react-icons/pi";

const DoctorDashboard = () => {
  const { userInfo } = useContext(GlobalContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Use the hook to get real data from Backend
  const { loading, stats, appointments, patients } = useDoctorDashboard();

  const handleLogout = () => {
    removeAccessToken();
    removeRefreshToken();
    navigate("/login");
  };

  if (loading) {
    return <PageLoader />;
  }

  // Formatting Helper for Django DateTime
  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString(); // e.g. 12/01/2025
  };

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full hidden md:flex flex-col z-20">
        <div className="p-6 flex items-center gap-2 border-b border-gray-100">
          <img src="/assets/logo/logo.svg" alt="MedTag" className="h-8 w-8" />
          <span className="text-xl font-[900] text-[#1D7D4B]">MedTag</span>
          <span className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-bold ml-1">DOC</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <SidebarItem 
            icon={<PiTrendUp />} 
            label="Dashboard" 
            active={activeTab === "dashboard"} 
            onClick={() => setActiveTab("dashboard")} 
          />
          <SidebarItem 
            icon={<PiUsersThree />} 
            label="My Patients" 
            active={activeTab === "patients"} 
            onClick={() => setActiveTab("patients")} 
          />
          <SidebarItem 
            icon={<PiCalendarCheck />} 
            label="Appointments" 
            active={activeTab === "appointments"} 
            onClick={() => setActiveTab("appointments")} 
          />
          <SidebarItem 
            icon={<PiFirstAidKit />} 
            label="Prescriptions" 
            active={activeTab === "prescriptions"} 
            onClick={() => setActiveTab("prescriptions")} 
          />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <SidebarItem icon={<PiGear />} label="Settings" onClick={() => navigate("/profile")} />
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium mt-1">
            <PiSignOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 transition-all duration-300">
        
        {/* Top Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Welcome back, Dr. {userInfo?.first_name || "Doctor"} 👋
            </h1>
            <p className="text-sm text-gray-500 mt-1">Here is your daily activity overview</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full relative transition-colors">
              <PiBell size={24} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-800">{userInfo?.first_name} {userInfo?.last_name}</p>
                <p className="text-xs text-gray-500">{userInfo?.specialization || "General"}</p>
              </div>
              <div className="w-10 h-10 bg-[#1D7D4B] text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md shadow-green-100">
                {userInfo?.first_name?.charAt(0) || "D"}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        {activeTab === "dashboard" && (
          <div className="animate-fade-in-up">
            
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard 
                icon={<PiUsersThree className="text-blue-600" />} 
                title="Total Patients" 
                value={stats.totalPatients} 
                trend="All time" 
                color="bg-blue-50" 
              />
              <StatCard 
                icon={<PiCalendarCheck className="text-purple-600" />} 
                title="Today's Appointments" 
                value={stats.appointmentsToday} 
                trend="Today" 
                color="bg-purple-50" 
              />
              <StatCard 
                icon={<PiFirstAidKit className="text-green-600" />} 
                title="Pending Actions" 
                value={stats.pendingReports} 
                trend="Requires Attention" 
                color="bg-green-50" 
              />
              <StatCard 
                icon={<PiChartPieSlice className="text-orange-600" />} 
                title="Completed Cases" 
                value={stats.completedCases} 
                trend="All time" 
                color="bg-orange-50" 
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Appointments List (From API) */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[400px]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <PiCalendarCheck className="text-blue-600" /> Recent Appointments
                  </h2>
                  <Link to="#" className="text-sm text-blue-600 font-semibold hover:underline">View All</Link>
                </div>
                <div className="p-4 flex-1 overflow-y-auto">
                  {appointments.length > 0 ? (
                    <div className="space-y-3">
                      {appointments.map((apt) => (
                        <div key={apt.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm uppercase">
                              {apt.patient?.user?.first_name?.charAt(0) || "P"}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-800 text-sm">
                                {apt.patient?.user?.first_name} {apt.patient?.user?.last_name}
                              </h4>
                              <p className="text-xs text-gray-500 capitalize">{apt.appointment_type}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-gray-800">{formatTime(apt.date_time)}</p>
                            <p className="text-xs text-gray-500">{formatDate(apt.date_time)}</p>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase mt-1 inline-block ${
                              apt.status === 'confirmed' ? 'bg-green-100 text-green-700' : 
                              apt.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {apt.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <PiCalendarCheck size={40} className="mb-2 opacity-50" />
                        <p>No appointments found</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Patients List (From API) */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-[400px]">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <PiUsersThree className="text-[#1D7D4B]" /> My Patients
                  </h2>
                  <Link to="#" className="text-sm text-[#1D7D4B] font-semibold hover:underline">View All</Link>
                </div>
                <div className="p-0 flex-1 overflow-y-auto">
                  {patients.length > 0 ? (
                    <table className="w-full text-left">
                      <thead className="text-xs text-gray-400 uppercase font-semibold border-b border-gray-100 sticky top-0 bg-white">
                        <tr>
                          <th className="py-3 pl-6">Name</th>
                          <th className="py-3">Blood Group</th>
                          <th className="py-3 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm divide-y divide-gray-50">
                        {patients.map((patient) => (
                          <tr key={patient.user.id} className="group hover:bg-gray-50 transition-colors">
                            <td className="py-3 pl-6 font-medium text-gray-800">
                                {patient.user.first_name} {patient.user.last_name}
                            </td>
                            <td className="py-3 text-gray-500">
                                <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-xs font-bold">
                                    {patient.blood_group || "N/A"}
                                </span>
                            </td>
                            <td className="py-3 pr-6 text-right">
                              <button className="text-blue-600 hover:text-blue-800 text-xs font-bold">View</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400">
                        <PiUsersThree size={40} className="mb-2 opacity-50" />
                        <p>No patients found</p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Placeholders for other tabs */}
        {activeTab !== "dashboard" && (
          <div className="flex flex-col items-center justify-center h-[60vh] bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <PiGear className="text-3xl text-gray-400 animate-spin-slow" />
            </div>
            <h3 className="text-xl font-bold text-gray-400">Module Under Development</h3>
            <p className="text-gray-400">The {activeTab} feature will be available soon.</p>
          </div>
        )}

      </main>
    </div>
  );
};

// --- Helper Components ---
const SidebarItem = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 font-medium group ${active ? "bg-[#1D7D4B] text-white shadow-md shadow-green-200" : "text-gray-600 hover:bg-green-50 hover:text-[#1D7D4B]"}`}>
    <span className={`text-xl ${active ? "text-white" : "text-gray-400 group-hover:text-[#1D7D4B]"}`}>{icon}</span>
    <span>{label}</span>
  </button>
);

const StatCard = ({ icon, title, value, trend, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color}`}><span className="text-2xl">{icon}</span></div>
      <span className="text-xs font-bold text-gray-500 bg-gray-50 px-2 py-1 rounded-md">{trend}</span>
    </div>
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-3xl font-[900] text-gray-800 mt-1 tracking-tight">{value}</p>
  </div>
);

export default DoctorDashboard;