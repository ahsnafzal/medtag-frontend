import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { getAccessToken } from "../../storage/storage";

const emptyForm = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  mobile_number: "",
  gender: "",
  birthday: "",
  user_type: "patient",
  is_active: true,
  specialization: "",
  license_number: "",
  hospital: "",
  experience_years: "",
  consultation_fee: "",
  blood_group: "",
  height: "",
  weight: "",
};

const AdminDashboard = () => {
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const [activeSection, setActiveSection] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [overview, setOverview] = useState({
    doctors_by_specialization: [],
    appointments: [],
    transactions: [],
    comments: [],
    pending_payment_approvals: [],
  });
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${getAccessToken()}`,
  });

  const parseError = (error) => {
    const data = error?.response?.data;
    if (!data) return "Something went wrong.";
    if (typeof data === "string") return data;
    if (data.error) return data.error;
    if (data.message) return data.message;
    if (typeof data === "object") {
      const first = Object.values(data)[0];
      if (Array.isArray(first)) return first[0];
      if (typeof first === "string") return first;
    }
    return "Request failed.";
  };

  const fetchUsers = async (section = activeSection) => {
    setLoading(true);
    try {
      const role = section === "patients" ? "patient" : section === "doctors" ? "doctor" : "";
      const url = role ? `${BASE_URL}/api/admin/users/?role=${role}` : `${BASE_URL}/api/admin/users/`;
      const response = await axios.get(url, { headers: getAuthHeaders() });
      setUsers(response.data || []);
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/api/admin/overview/`, { headers: getAuthHeaders() });
      setOverview(response.data || {});
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (["patients", "doctors"].includes(activeSection)) fetchUsers();
    else fetchOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  const metrics = useMemo(() => {
    const doctors = (overview.doctors || users).filter((u) => u.role === "doctor" || u.user_type === "doctor").length;
    const patients = (overview.patients || users).filter((u) => u.role === "patient" || u.user_type === "patient").length;
    const active = users.filter((u) => u.is_active).length;
    return { doctors, patients, active };
  }, [users, overview]);

  const openCreateModal = () => {
    setIsEditMode(false);
    setSelectedUser(null);
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setIsEditMode(true);
    setSelectedUser(user);
    setFormData({
      email: user.email || "",
      password: "",
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      mobile_number: user.mobile_number || "",
      gender: user.gender || "",
      birthday: user.birthday || "",
      user_type: user.role === "admin" ? "admin" : user.user_type || "patient",
      is_active: !!user.is_active,
      specialization: user.doctor_profile?.specialization || "",
      license_number: user.doctor_profile?.license_number || "",
      hospital: user.doctor_profile?.hospital || "",
      experience_years: user.doctor_profile?.experience_years ?? "",
      consultation_fee: user.doctor_profile?.consultation_fee ?? "",
      blood_group: user.patient_profile?.blood_group || "",
      height: user.patient_profile?.height ?? "",
      weight: user.patient_profile?.weight ?? "",
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const buildPayload = () => {
    const payload = {
      email: formData.email,
      first_name: formData.first_name,
      last_name: formData.last_name,
      mobile_number: formData.mobile_number || null,
      gender: formData.gender || null,
      birthday: formData.birthday || null,
      user_type: formData.user_type,
      is_active: formData.is_active,
    };
    if (formData.password) payload.password = formData.password;
    if (formData.user_type === "doctor") {
      payload.specialization = formData.specialization || "";
      payload.license_number = formData.license_number || "";
      payload.hospital = formData.hospital || "";
      payload.experience_years = formData.experience_years === "" ? 0 : Number(formData.experience_years);
      payload.consultation_fee = formData.consultation_fee === "" ? 0 : Number(formData.consultation_fee);
    }
    if (formData.user_type === "patient") {
      payload.blood_group = formData.blood_group || "";
      payload.height = formData.height === "" ? null : Number(formData.height);
      payload.weight = formData.weight === "" ? null : Number(formData.weight);
    }
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = buildPayload();
    if (!isEditMode && !payload.password) {
      Swal.fire("Error", "Password is required for new user.", "error");
      return;
    }
    try {
      if (isEditMode && selectedUser) {
        await axios.put(`${BASE_URL}/api/admin/users/${selectedUser.id}/`, payload, { headers: getAuthHeaders() });
        Swal.fire({ icon: "success", title: "Updated", text: "User updated successfully." });
      } else {
        await axios.post(`${BASE_URL}/api/admin/users/`, payload, { headers: getAuthHeaders() });
        Swal.fire({ icon: "success", title: "Created", text: "User created successfully." });
      }
      closeModal();
      fetchUsers();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handleDelete = async (user) => {
    const result = await Swal.fire({
      title: "Deactivate user?",
      text: `Are you sure you want to deactivate ${user.first_name} ${user.last_name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, deactivate",
    });
    if (!result.isConfirmed) return;
    try {
      await axios.delete(`${BASE_URL}/api/admin/users/${user.id}/`, { headers: getAuthHeaders() });
      Swal.fire({ icon: "success", title: "Deactivated", text: "User deactivated successfully." });
      fetchUsers();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handlePaymentDecision = async (appointmentId, decision) => {
    try {
      await axios.post(`${BASE_URL}/api/admin/payments/${appointmentId}/decision/`, { decision }, { headers: getAuthHeaders() });
      Swal.fire("Success", `Payment ${decision}d successfully.`, "success");
      fetchOverview();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handleEditAppointment = async (apt) => {
    const { value: formValues } = await Swal.fire({
      title: "Edit Appointment",
      html: `
        <input id="swal-date" class="swal2-input" type="datetime-local" value="${new Date(apt.date_time).toISOString().slice(0, 16)}" />
        <select id="swal-status" class="swal2-input">
          <option value="pending" ${apt.status === "pending" ? "selected" : ""}>Pending</option>
          <option value="confirmed" ${apt.status === "confirmed" ? "selected" : ""}>Confirmed</option>
          <option value="completed" ${apt.status === "completed" ? "selected" : ""}>Completed</option>
          <option value="cancelled" ${apt.status === "cancelled" ? "selected" : ""}>Cancelled</option>
        </select>
      `,
      preConfirm: () => ({
        date_time: document.getElementById("swal-date").value,
        status: document.getElementById("swal-status").value,
      }),
      showCancelButton: true,
    });
    if (!formValues) return;
    try {
      await axios.put(`${BASE_URL}/api/admin/appointments/${apt.id}/`, formValues, { headers: getAuthHeaders() });
      Swal.fire("Updated", "Appointment updated.", "success");
      fetchOverview();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handleCancelAppointment = async (apt) => {
    const result = await Swal.fire({ title: "Cancel appointment?", icon: "warning", showCancelButton: true });
    if (!result.isConfirmed) return;
    try {
      await axios.delete(`${BASE_URL}/api/admin/appointments/${apt.id}/`, { headers: getAuthHeaders() });
      Swal.fire("Cancelled", "Appointment cancelled.", "success");
      fetchOverview();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handleEditComment = async (comment) => {
    const { value } = await Swal.fire({
      title: "Edit Comment",
      input: "textarea",
      inputValue: comment.text || "",
      showCancelButton: true,
    });
    if (value === undefined) return;
    try {
      await axios.put(`${BASE_URL}/api/admin/comments/${comment.id}/`, { text: value }, { headers: getAuthHeaders() });
      Swal.fire("Updated", "Comment updated.", "success");
      fetchOverview();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const handleDeleteComment = async (comment) => {
    const result = await Swal.fire({ title: "Delete comment?", icon: "warning", showCancelButton: true });
    if (!result.isConfirmed) return;
    try {
      await axios.delete(`${BASE_URL}/api/admin/comments/${comment.id}/`, { headers: getAuthHeaders() });
      Swal.fire("Deleted", "Comment deleted.", "success");
      fetchOverview();
    } catch (error) {
      Swal.fire("Error", parseError(error), "error");
    }
  };

  const showUsersTable = activeSection === "patients" || activeSection === "doctors";

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-64 bg-[#111827] text-white p-5">
        <h1 className="text-xl font-black mb-8">MedTag Admin</h1>
        {["dashboard", "patients", "doctors", "appointments", "comments", "transactions"].map((item) => (
          <button
            key={item}
            onClick={() => setActiveSection(item)}
            className={`w-full text-left px-3 py-2 rounded mb-2 capitalize ${activeSection === item ? "bg-[#1D7D4B]" : "hover:bg-gray-700"}`}
          >
            {item}
          </button>
        ))}
      </aside>

      <main className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold capitalize">{activeSection}</h2>
          {showUsersTable && (
            <button onClick={openCreateModal} className="bg-[#1D7D4B] text-white px-4 py-2 rounded-lg font-semibold">
              Add New User
            </button>
          )}
        </div>

        {activeSection === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <MetricCard title="Doctors" value={metrics.doctors} />
              <MetricCard title="Patients" value={metrics.patients} />
              <MetricCard title="Active Users" value={metrics.active} />
              <MetricCard title="Pending Payments" value={overview.pending_payment_approvals?.length || 0} />
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-bold mb-3">Doctors by Specialization</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(overview.doctors_by_specialization || []).map((item) => (
                  <div key={item.specialization} className="border rounded-lg p-3">
                    <p className="font-semibold">{item.specialization}</p>
                    <p className="text-sm text-gray-500">{item.count} doctor(s)</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSection === "appointments" && (
          <TableCard loading={loading} emptyText="No appointments found.">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3">Patient</th>
                  <th className="text-left p-3">Doctor</th>
                  <th className="text-left p-3">Date/Time</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Payment</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(overview.appointments || []).map((apt) => (
                  <tr key={apt.id} className="border-t">
                    <td className="p-3">{apt.patient_first_name} {apt.patient_last_name}</td>
                    <td className="p-3">Dr. {apt.doctor_first_name} {apt.doctor_last_name}</td>
                    <td className="p-3">{new Date(apt.date_time).toLocaleString()}</td>
                    <td className="p-3 capitalize">{apt.status}</td>
                    <td className="p-3 capitalize">{apt.payment_status}</td>
                    <td className="p-3 space-x-2">
                      <button className="text-blue-600 font-semibold" onClick={() => handleEditAppointment(apt)}>Edit</button>
                      <button className="text-red-600 font-semibold" onClick={() => handleCancelAppointment(apt)}>Cancel</button>
                      {apt.payment_status === "pending" && (
                        <>
                          <button className="text-green-600 font-semibold" onClick={() => handlePaymentDecision(apt.id, "approve")}>Approve</button>
                          <button className="text-orange-600 font-semibold" onClick={() => handlePaymentDecision(apt.id, "reject")}>Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}

        {activeSection === "comments" && (
          <TableCard loading={loading} emptyText="No comments found.">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3">Appointment</th>
                  <th className="text-left p-3">From</th>
                  <th className="text-left p-3">Comment</th>
                  <th className="text-left p-3">Created</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(overview.comments || []).map((comment) => (
                  <tr key={comment.id} className="border-t">
                    <td className="p-3">#{comment.appointment_id}</td>
                    <td className="p-3 capitalize">{comment.sender_type}</td>
                    <td className="p-3">{comment.text || "-"}</td>
                    <td className="p-3">{new Date(comment.created_at).toLocaleString()}</td>
                    <td className="p-3 space-x-2">
                      <button className="text-blue-600 font-semibold" onClick={() => handleEditComment(comment)}>Edit</button>
                      <button className="text-red-600 font-semibold" onClick={() => handleDeleteComment(comment)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}

        {activeSection === "transactions" && (
          <TableCard loading={loading} emptyText="No transactions found.">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3">Appointment</th>
                  <th className="text-left p-3">Patient</th>
                  <th className="text-left p-3">Doctor</th>
                  <th className="text-left p-3">Specialization</th>
                  <th className="text-left p-3">Amount</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Date/Time</th>
                </tr>
              </thead>
              <tbody>
                {(overview.transactions || []).map((tx) => (
                  <tr key={`${tx.appointment_id}-${tx.payment_id || "x"}`} className="border-t">
                    <td className="p-3">#{tx.appointment_id}</td>
                    <td className="p-3">{tx.patient_name}</td>
                    <td className="p-3">Dr. {tx.doctor_name}</td>
                    <td className="p-3">{tx.doctor_specialization || "General"}</td>
                    <td className="p-3">${tx.amount}</td>
                    <td className="p-3 capitalize">{tx.payment_status}</td>
                    <td className="p-3">{new Date(tx.date_time).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}

        {showUsersTable && (
          <TableCard loading={loading} emptyText="No users found.">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left p-3">Name</th>
                  <th className="text-left p-3">Email</th>
                  <th className="text-left p-3">Role</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t">
                    <td className="p-3">{user.first_name} {user.last_name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3 capitalize">{user.role}</td>
                    <td className="p-3">{user.is_active ? "Active" : "Inactive"}</td>
                    <td className="p-3 space-x-2">
                      <button className="text-blue-600 font-semibold" onClick={() => openEditModal(user)}>Edit</button>
                      <button className="text-red-600 font-semibold" onClick={() => handleDelete(user)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableCard>
        )}
      </main>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">{isEditMode ? "Edit User" : "Add New User"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input name="first_name" label="First Name" value={formData.first_name} onChange={handleChange} />
                <Input name="last_name" label="Last Name" value={formData.last_name} onChange={handleChange} />
                <Input name="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
                <Input name="password" label={isEditMode ? "Password (optional)" : "Password"} type="password" value={formData.password} onChange={handleChange} />
                <Input name="mobile_number" label="Mobile" value={formData.mobile_number} onChange={handleChange} />
                <Input name="birthday" label="Birthday" type="date" value={formData.birthday || ""} onChange={handleChange} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Select name="gender" label="Gender" value={formData.gender || ""} onChange={handleChange} options={["", "male", "female"]} />
                <Select name="user_type" label="Role" value={formData.user_type} onChange={handleChange} options={["patient", "doctor", "admin"]} />
              </div>
              {formData.user_type === "doctor" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input name="specialization" label="Specialization" value={formData.specialization} onChange={handleChange} />
                  <Input name="license_number" label="License Number" value={formData.license_number} onChange={handleChange} />
                  <Input name="hospital" label="Hospital" value={formData.hospital} onChange={handleChange} />
                  <Input name="experience_years" label="Experience Years" type="number" value={formData.experience_years} onChange={handleChange} />
                  <Input name="consultation_fee" label="Consultation Fee" type="number" value={formData.consultation_fee} onChange={handleChange} />
                </div>
              )}
              {formData.user_type === "patient" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Input name="blood_group" label="Blood Group" value={formData.blood_group} onChange={handleChange} />
                  <Input name="height" label="Height" type="number" value={formData.height} onChange={handleChange} />
                  <Input name="weight" label="Weight" type="number" value={formData.weight} onChange={handleChange} />
                </div>
              )}
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange} />
                Active user
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" className="px-4 py-2 border rounded" onClick={closeModal}>Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#1D7D4B] text-white rounded font-semibold">{isEditMode ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const TableCard = ({ loading, children, emptyText }) => {
  if (loading) return <div className="bg-white rounded-xl border border-gray-200 p-6 text-gray-500">Loading...</div>;
  return <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">{children || <div className="p-6 text-gray-500">{emptyText}</div>}</div>;
};

const MetricCard = ({ title, value }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5">
    <p className="text-gray-500 text-sm">{title}</p>
    <p className="text-2xl font-black text-gray-900 mt-1">{value}</p>
  </div>
);

const Input = ({ label, ...props }) => (
  <div>
    <label className="text-xs text-gray-500 uppercase font-bold">{label}</label>
    <input {...props} className="w-full border rounded px-3 py-2 mt-1" />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div>
    <label className="text-xs text-gray-500 uppercase font-bold">{label}</label>
    <select {...props} className="w-full border rounded px-3 py-2 mt-1">
      {options.map((o) => (
        <option key={o} value={o}>{o || "Select"}</option>
      ))}
    </select>
  </div>
);

export default AdminDashboard;
