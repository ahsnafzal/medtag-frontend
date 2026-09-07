import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { getAccessToken } from "../storage/storage";

// --- Utility Functions (Moved outside to avoid dependency loop) ---

// Format file size to readable format
const formatFileSize = (bytes) => {
  if (bytes === 0 || !bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Get file type from filename
const getFileType = (filename) => {
  if (!filename) return 'unknown';
  const ext = filename.split('.').pop().toLowerCase();
  
  const fileTypes = {
    'pdf': 'PDF Document',
    'doc': 'Word Document',
    'docx': 'Word Document',
    'txt': 'Text File',
    'jpg': 'Image',
    'jpeg': 'Image',
    'png': 'Image',
    'gif': 'Image',
    'bmp': 'Image',
    'webp': 'Image',
    'ppt': 'PowerPoint',
    'pptx': 'PowerPoint',
    'xls': 'Excel',
    'xlsx': 'Excel',
  };
  
  return fileTypes[ext] || 'File';
};

// Get file icon class
const getFileIcon = (filename) => {
  if (!filename) return 'pdf';
  const ext = filename.split('.').pop().toLowerCase();
  
  if (['pdf'].includes(ext)) return 'pdf';
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)) return 'image';
  if (['doc', 'docx'].includes(ext)) return 'word';
  if (['xls', 'xlsx'].includes(ext)) return 'excel';
  if (['ppt', 'pptx'].includes(ext)) return 'powerpoint';
  if (['txt'].includes(ext)) return 'text';
  return 'file';
};

// Process file data from API
const processFileData = (fileData) => {
  return {
    id: fileData.id || fileData._id || Math.random().toString(36).substr(2, 9),
    filename: fileData.filename || fileData.name || 'Unnamed File',
    file_type: fileData.file_type || getFileType(fileData.filename),
    file_icon: getFileIcon(fileData.filename),
    file_size: fileData.file_size ? formatFileSize(fileData.file_size) : formatFileSize(fileData.size || 0),
    uploaded_at: fileData.uploaded_at || fileData.created_at || fileData.upload_date || new Date().toISOString(),
    url: fileData.url || fileData.file_url || fileData.download_url || null,
    thumbnail: fileData.thumbnail || fileData.preview_url || null,
    description: fileData.description || '',
    category: fileData.category || 'medical',
    is_public: fileData.is_public || false
  };
};

const useFiles = () => {
  // ✅ CRITICAL FIX: Added fallback URL to prevent 'undefined' errors
  const BASE_URL = process.env.REACT_APP_BASE_URL || "http://127.0.0.1:8000";
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch files from API
  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = getAccessToken();
      
      if (!token) {
        setError('No authentication token found');
        setLoading(false);
        return;
      }

      const response = await axios.get(`${BASE_URL}/api/upload/`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      // Process the response data
      let filesData = response.data || [];
      
      // Handle different response structures
      if (Array.isArray(filesData)) {
        filesData = filesData.map(processFileData);
      } else if (filesData.files && Array.isArray(filesData.files)) {
        filesData = filesData.files.map(processFileData);
      } else if (filesData.data && Array.isArray(filesData.data)) {
        filesData = filesData.data.map(processFileData);
      } else {
        filesData = [processFileData(filesData)];
      }

      setFiles(filesData);
      setLoading(false);
      
      return { success: true, data: filesData };
      
    } catch (error) {
      setLoading(false);
      
      let errorMessage = "Failed to fetch files. Please try again.";
      
      if (error.response) {
        if (error.response.status === 401) {
          errorMessage = "Session expired. Please login again.";
        } else if (error.response.status === 404) {
          errorMessage = "Files endpoint not found.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response.data?.error) {
          errorMessage = error.response.data.error;
        }
      } else if (error.request) {
        errorMessage = "Network error. Please check your connection.";
      }
      
      setError(errorMessage);
      
      Swal.fire({
        icon: "error",
        title: "Error Loading Files",
        text: errorMessage,
        confirmButtonText: "Try Again",
        showCancelButton: true,
        cancelButtonText: "Cancel",
        customClass: { 
          confirmButton: "custom-red-button",
          cancelButton: "custom-gray-button"
        }
      }).then((result) => {
        if (result.isConfirmed) {
          fetchFiles();
        }
      });
      
      return { success: false, error: errorMessage };
    }
  }, [BASE_URL]); // processFileData is now external, so we don't need it here

  // Delete a file
  const deleteFile = async (fileId) => {
    try {
      const token = getAccessToken();
      await axios.delete(`${BASE_URL}/api/upload/${fileId}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setFiles(prev => prev.filter(file => file.id !== fileId));
      
      Swal.fire({
        icon: "success",
        title: "File Deleted",
        text: "File has been deleted successfully.",
        timer: 2000,
        showConfirmButton: false
      });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Failed to delete file.";
      
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: errorMessage,
        customClass: { confirmButton: "custom-red-button" }
      });
      
      return { success: false, error: errorMessage };
    }
  };

  // Download a file
  const downloadFile = async (file) => {
    try {
      if (file.url) {
        window.open(file.url, '_blank');
        return { success: true };
      }
      
      const token = getAccessToken();
      const response = await axios.get(`${BASE_URL}/api/upload/${file.id}/download/`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      return { success: true };
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Failed to download file.";
      
      Swal.fire({
        icon: "error",
        text: errorMessage,
        customClass: { confirmButton: "custom-red-button" }
      });
      
      return { success: false, error: errorMessage };
    }
  };

  // Upload a new file
  const uploadFile = async (formData) => {
    try {
      const token = getAccessToken();
      const response = await axios.post(`${BASE_URL}/api/upload/`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const newFile = processFileData(response.data);
      setFiles(prev => [newFile, ...prev]);
      
      return { success: true, data: newFile };
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Failed to upload file.";
      throw new Error(errorMessage);
    }
  };

  // Initial fetch on mount
  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  return { 
    loading, 
    files, 
    error,
    fetchFiles,
    deleteFile,
    downloadFile,
    uploadFile,
    formatFileSize,
    getFileType,
    getFileIcon
  };
};

export default useFiles;