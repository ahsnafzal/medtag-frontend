import React, { useState } from 'react';
import axios from 'axios';
import { getAccessToken } from '../../../storage/storage'; // FIXED IMPORT

const EnhancedEditableProfile = ({ userInfo, onUpdate }) => {
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        first_name: userInfo?.first_name || '',
        last_name: userInfo?.last_name || '',
        email: userInfo?.email || '',
        mobile_number: userInfo?.mobile_number || '',
        gender: userInfo?.gender || 'Male',
        birthday: userInfo?.birthday || '2001-01-01'
    });

    const BASE_URL = process.env.REACT_APP_BASE_URL;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const token = getAccessToken();
            const response = await axios.put(
                `${BASE_URL}/api/profile/update/`,
                formData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            console.log('Profile updated:', response.data);

            if (onUpdate) {
                onUpdate(response.data); // This should update the global context
            }

            setEditing(false);

            // Also update the local form data with the response
            setFormData({
                first_name: response.data.first_name || '',
                last_name: response.data.last_name || '',
                email: response.data.email || '',
                mobile_number: response.data.mobile_number || '',
                gender: response.data.gender || 'Male',
                birthday: response.data.birthday ? response.data.birthday.split('T')[0] : '2001-01-01'
            });

            alert('Profile updated successfully!');

        } catch (error) {
            console.error('Update error:', error);
            console.error('Error details:', error.response);

            const errorMessage = error.response?.data?.error ||
                error.response?.data?.message ||
                error.response?.data?.detail ||
                'Failed to update profile';
            alert(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            first_name: userInfo?.first_name || '',
            last_name: userInfo?.last_name || '',
            email: userInfo?.email || '',
            mobile_number: userInfo?.mobile_number || '',
            gender: userInfo?.gender || 'Male',
            birthday: userInfo?.birthday || '2001-01-01'
        });
        setEditing(false);
    };

    return (
        <div className="space-y-6">
            {/* Email Field (Read-only) */}
            <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Email</span>
                <span className="text-gray-800">{userInfo?.email}</span>
            </div>

            {/* Full Name Field */}
            <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Full Name</span>
                {editing ? (
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleInputChange}
                            className="border rounded px-2 py-1 w-32"
                            placeholder="First Name"
                        />
                        <input
                            type="text"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleInputChange}
                            className="border rounded px-2 py-1 w-32"
                            placeholder="Last Name"
                        />
                    </div>
                ) : (
                    <span className="text-gray-800">
                        {userInfo?.first_name} {userInfo?.last_name}
                    </span>
                )}
            </div>

            {/* Gender Field */}
            <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Gender</span>
                {editing ? (
                    <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className="border rounded px-2 py-1"
                    >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>
                ) : (
                    <span className="text-gray-800">{userInfo?.gender || 'Male'}</span>
                )}
            </div>

            {/* Birthday Field */}
            <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Birthday</span>
                {editing ? (
                    <input
                        type="date"
                        name="birthday"
                        value={formData.birthday}
                        onChange={handleInputChange}
                        className="border rounded px-2 py-1"
                    />
                ) : (
                    <span className="text-gray-800">
                        {userInfo?.birthday ? new Date(userInfo.birthday).toLocaleDateString() : '01/01/2001'}
                    </span>
                )}
            </div>

            {/* Mobile Number Field */}
            <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-500">Contact Phone</span>
                {editing ? (
                    <input
                        type="tel"
                        name="mobile_number"
                        value={formData.mobile_number}
                        onChange={handleInputChange}
                        className="border rounded px-2 py-1 w-40"
                        placeholder="Phone number"
                    />
                ) : (
                    <span className="text-gray-800">
                        {userInfo?.mobile_number || '09876543'}
                    </span>
                )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 mt-6">
                {editing ? (
                    <>
                        <button
                            onClick={handleCancel}
                            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => setEditing(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        Edit Profile
                    </button>
                )}
            </div>
        </div>
    );
};

export default EnhancedEditableProfile;