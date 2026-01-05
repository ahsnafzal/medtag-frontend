import React, { useState } from 'react';
import axios from 'axios';

import { getAccessToken } from '../../../storage/storage'; // FIXED IMPORT PATH

const ProfilePictureUpload = ({ currentUser, onUpdate }) => {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(
    currentUser?.profile_pic || 
    currentUser?.avatar_url || 
    '/assets/logo/24.png'
  );
  
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    console.log('File selected:', file);
    
    if (!file) {
      console.log('No file selected');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (JPEG, PNG, etc.)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Please select an image smaller than 5MB');
      return;
    }

    console.log('File validation passed, creating preview...');

    const reader = new FileReader();
    reader.onload = (e) => {
      console.log('Preview created');
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);

    console.log('Starting upload...');
    await uploadProfilePicture(file);
  };

  const uploadProfilePicture = async (file) => {
    setUploading(true);
    console.log('Upload function called with file:', file.name);
    
    try {
      const token = getAccessToken();
      console.log('Token found:', !!token);
      
      const formData = new FormData();
      formData.append('profile_pic', file);
      console.log('FormData created with profile_pic field');

      console.log('Sending request to:', `${BASE_URL}/api/profile/update/`);

      const response = await axios.put(
        `${BASE_URL}/api/profile/update/`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          }
        }
      );

      console.log('Upload SUCCESS! Response:', response.data);
      
      if (onUpdate) {
        onUpdate(response.data);
      }

      alert('Profile picture updated successfully!');

    } catch (error) {
      console.error('Upload FAILED:', error);
      console.error('Error response:', error.response);
      
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          'Failed to upload profile picture';
      alert(`Error: ${errorMessage}`);
    } finally {
      setUploading(false);
      console.log('Upload finished');
    }
  };

  return (
    <div className="flex flex-col items-center space-y-3">
      <div className="relative">
        <img
          src={previewUrl}
          alt="Profile"
          className="w-20 h-20 rounded-full object-cover border-2 border-green-500"
        />
        {uploading && (
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
            <div className="text-white text-xs">Uploading...</div>
          </div>
        )}
      </div>

      <label className="cursor-pointer bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition duration-200">
        {uploading ? 'Uploading...' : 'Change'}
        <input
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={uploading}
        />
      </label>
    </div>
  );
};

export default ProfilePictureUpload;