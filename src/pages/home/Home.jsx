import React, { useState, useEffect, useContext, useRef } from "react";
import { Link, Navigate } from "react-router-dom";
import GlobalContext from "../../context/GlobalContext";
import usePatientData from "../../services/usePatientData"; // Import new hook
import { MdOutlineCloudUpload, MdClose, MdZoomOutMap } from "react-icons/md";
import {
  FaRegQuestionCircle, FaFilePdf, FaFileImage, FaFileWord, FaFileExcel,
  FaFilePowerpoint, FaEye, FaDownload, FaTrash, FaFileAlt, FaFileMedical
} from "react-icons/fa";
import {
  PiStethoscope, PiMapPin, PiStarFill, PiCalendarPlus, PiMagnifyingGlass
} from "react-icons/pi";
import { useFormik } from "formik";
import * as Yup from "yup";
import useUpload from "../../services/useUpload";
import { ButtonLoader1 } from "../../components/shared/ButtonLoaders";
import { CiSearch, CiFilter } from "react-icons/ci";
import useFiles from "../../services/useFiles";
import Dropdown from "./components/dropdown";
import Swal from "sweetalert2";

function Home() {
  const { userInfo } = useContext(GlobalContext);
  const { doctors, loading: dataLoading } = usePatientData(); // Get doctors list
  const [refreshTrigger, setRefreshTrigger] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const BASE_URL = process.env.REACT_APP_BASE_URL;

  // Doctor Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", "Cardiologist", "Dermatologist", "General Physician", "Neurologist", "Pediatrician"];

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  // Filter Doctors Logic
  const filteredDoctors = doctors.filter((doc) => {
    const spec = doc.specialization || "General";
    const matchesCategory = selectedCategory === "All" || spec === selectedCategory;

    const fullName = `${doc.user?.first_name} ${doc.user?.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) ||
      spec.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 relative pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="flex justify-between items-center px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src="/assets/logo/logo.svg" alt="MedTag" className="h-8" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              MedTag
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <h1 className="font-semibold text-gray-900">
                {userInfo?.first_name} {userInfo?.last_name}
              </h1>
              <p className="text-sm text-gray-500">Patient Portal</p>
            </div>
            <Dropdown />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-light text-gray-800">
            Welcome back,{" "}
            <span className="font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
              {userInfo?.first_name}!
            </span>
          </h1>
          <p className="text-gray-600 mt-2">Manage your records or consult a specialist below.</p>
        </div>

        {/* --- DOCTOR CONSULTATION SECTION --- */}
        <div className="mb-12 animate-slide-in-up">
          <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center mb-6 gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <PiStethoscope className="text-[#1D7D4B] text-2xl" /> Find a Specialist
              </h2>
              <p className="text-sm text-gray-500">Select a category to find the right doctor for you</p>
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${selectedCategory === cat
                      ? "bg-[#1D7D4B] text-white shadow-lg shadow-green-200"
                      : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataLoading ? (
              <div className="col-span-full py-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1D7D4B]"></div>
              </div>
            ) : filteredDoctors.length > 0 ? (
              filteredDoctors.map((doc) => (
                <div key={doc.user.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 group">
                  <div className="flex gap-4">
                    <img
                      src={doc.user.profile_pic ? `${BASE_URL}${doc.user.profile_pic}` : "https://via.placeholder.com/150"}
                      alt={doc.user.first_name}
                      className="w-16 h-16 rounded-xl object-cover bg-gray-100"
                    />
                    <div>
                      <h3 className="font-bold text-gray-900 leading-tight group-hover:text-[#1D7D4B] transition-colors">
                        Dr. {doc.user.first_name} {doc.user.last_name}
                      </h3>
                      <p className="text-sm text-gray-500">{doc.specialization || "General Physician"}</p>
                      <div className="flex items-center gap-1 text-yellow-500 text-xs mt-1">
                        <PiStarFill /> <span className="text-gray-700 font-bold">4.8</span>
                        <span className="text-gray-400">• {doc.experience_years} yrs exp</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                      {doc.specialization || "Specialist"}
                    </span>
                    <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide">
                      Consultation
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div className="flex items-center text-gray-400 text-xs">
                      <PiMapPin className="mr-1 text-sm" /> {doc.hospital || "Medical Center"}
                    </div>

                    {/* Link to Doctor Profile Page (Updated to use Real ID) */}
                    <Link
                      to={`/book-appointment/${doc.user.id}`} // ✅ UPDATED LINK
                      className="bg-gray-900 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 hover:bg-[#1D7D4B] transition-colors"
                    >
                      Book Now <PiCalendarPlus />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500">No doctors found in this category.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upload Section */}
        <UploadDocument setRefreshTrigger={setRefreshTrigger} />

        {/* Quick Actions */}
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-8 mb-8">
          <button className="group px-6 md:px-8 py-3 border-2 border-blue-500 text-blue-600 rounded-full font-semibold hover:bg-blue-50 transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
              <span className="text-xs font-bold">QR</span>
            </div>
            Generate QR Code
          </button>
          <button className="group px-6 md:px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:shadow-blue-500/25 flex items-center gap-2">
            <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center text-blue-600 group-hover:rotate-12 transition-transform">
              📊
            </div>
            Health Summary
          </button>
        </div>

        {/* File List */}
        <FileList
          refreshTrigger={refreshTrigger}
          onFilePreview={(file) => {
            setPreviewFile(file);
            setIsPreviewOpen(true);
          }}
          onRefresh={() => setRefreshTrigger(prev => !prev)}
        />
      </div>

      {/* File Preview Modal */}
      {isPreviewOpen && previewFile && (
        <FilePreviewModal
          file={previewFile}
          onClose={() => setIsPreviewOpen(false)}
          onRefresh={() => setRefreshTrigger(prev => !prev)}
        />
      )}
    </div>
  );
}

// --- SUB COMPONENTS (UploadDocument, FileList, FilePreviewModal) ---

function UploadDocument({ setRefreshTrigger }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const { Upload } = useUpload();

  const allowedFileTypes = [
    ".pdf", ".doc", ".docx", ".txt",
    ".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp",
    ".ppt", ".pptx", ".xls", ".xlsx"
  ];

  const initialValues = { file: null };

  const { handleSubmit, setFieldValue, resetForm } =
    useFormik({
      initialValues,
      validationSchema: Yup.object().shape({ file: Yup.string() }),
      onSubmit: async (values) => {
        setIsUploading(true);
        setUploadProgress(0);

        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            if (prev >= 90) {
              clearInterval(progressInterval);
              return 90;
            }
            return prev + 10;
          });
        }, 200);

        const formData = new FormData();
        formData.append("file", values.file);

        try {
          await Upload(formData);
          setUploadProgress(100);

          Swal.fire({
            icon: "success",
            title: "Upload Successful!",
            text: "Your medical document has been uploaded successfully.",
            timer: 2000,
            showConfirmButton: false
          });

          setTimeout(() => {
            resetForm();
            setSelectedFile(null);
            setRefreshTrigger(prev => !prev);
            setIsUploading(false);
            setUploadProgress(0);
          }, 500);
        } catch (error) {
          setIsUploading(false);
          setUploadProgress(0);
          setFileError("Upload failed. Please try again.");
        }
      },
    });

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    validateAndSetFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file) => {
    if (!file) return;
    const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
    const isValidFileType = allowedFileTypes.includes(fileExtension);

    if (!isValidFileType) {
      setFileError("Please select only supported file types.");
      setSelectedFile(null);
      setFieldValue("file", null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFileError("File size should be less than 10MB");
      setSelectedFile(null);
      setFieldValue("file", null);
      return;
    }
    setSelectedFile(file);
    setFieldValue("file", file);
    setFileError("");
  };

  const handleDragOver = (event) => { event.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (event) => { event.preventDefault(); setIsDragging(false); };
  const formatFileSize = (size) => (size / (1024 * 1024)).toFixed(2) + " MB";

  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['pdf'].includes(ext)) return <FaFilePdf className="text-red-500 text-xl" />;
    if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) return <FaFileImage className="text-green-500 text-xl" />;
    if (['doc', 'docx'].includes(ext)) return <FaFileWord className="text-blue-500 text-xl" />;
    if (['xls', 'xlsx'].includes(ext)) return <FaFileExcel className="text-green-600 text-xl" />;
    return <FaFileMedical className="text-gray-500 text-xl" />;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100 animate-fade-in-up">
      <div className="flex items-center justify-center gap-2 mb-2">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
          <MdOutlineCloudUpload className="text-white text-lg" />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-800">Upload Documents</h2>
      </div>
      <p className="text-gray-600 text-center mb-6">Securely store your prescriptions & reports</p>

      <div
        onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer group ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'}`}
        onClick={() => document.getElementById('file').click()}
      >
        <MdOutlineCloudUpload className={`text-6xl mx-auto mb-4 transition-all ${isDragging ? 'text-blue-500 scale-110' : 'text-gray-400 group-hover:text-blue-400'}`} />
        <p className="text-lg font-semibold text-gray-700 mb-2">Drag & Drop files here</p>
        <p className="text-sm text-gray-500 mb-4">PDF, Word, Excel, Images (Max 10MB)</p>
        <input type="file" id="file" name="file" onChange={handleFileChange} className="hidden" accept={allowedFileTypes.join(',')} />
        <label htmlFor="file" className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg cursor-pointer">Browse Files</label>
      </div>

      {isUploading && (
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2"><span>Uploading...</span><span>{uploadProgress}%</span></div>
          <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2.5 rounded-full transition-all" style={{ width: `${uploadProgress}%` }}></div></div>
        </div>
      )}

      {selectedFile && !isUploading && (
        <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl flex items-center gap-3 animate-fade-in">
          {getFileIcon(selectedFile.name)}
          <div className="flex-1">
            <p className="font-semibold text-gray-800 truncate">{selectedFile.name}</p>
            <div className="flex items-center gap-4 mt-1"><span className="text-sm text-gray-600">{formatFileSize(selectedFile.size)}</span></div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setSelectedFile(null); setFieldValue("file", null); }} className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full"><MdClose size={20} /></button>
        </div>
      )}

      {fileError && <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">⚠️ {fileError}</div>}

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center text-gray-600"><FaRegQuestionCircle className="w-5 h-5 mr-2 text-blue-500" /><span className="text-sm">Need help?</span></div>
        <div className="flex gap-3">
          <button onClick={() => { setSelectedFile(null); resetForm(); }} className="px-5 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50" disabled={isUploading}>Cancel</button>
          <button onClick={handleSubmit} disabled={isUploading || !selectedFile} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 flex items-center gap-2">{isUploading ? <><ButtonLoader1 /><span>Uploading...</span></> : "Upload Now"}</button>
        </div>
      </div>
    </div>
  );
}

function FileList({ refreshTrigger, onFilePreview, onRefresh }) {
  const { loading, files, error, fetchFiles, deleteFile, downloadFile, formatFileSize } = useFiles();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");

  useEffect(() => { fetchFiles(); }, [refreshTrigger, fetchFiles]);

  useEffect(() => {
    if (files && Array.isArray(files)) {
      let filtered = files.filter(file => file.filename?.toLowerCase().includes(searchTerm.toLowerCase()));
      if (selectedFilter !== "all") {
        filtered = filtered.filter(file => file.file_icon === selectedFilter);
      }
      setFilteredFiles(filtered);
    }
  }, [files, searchTerm, selectedFilter]);

  const getFileIconComponent = (file) => {
    switch (file.file_icon) {
      case 'pdf': return <FaFilePdf className="text-red-500 text-xl" />;
      case 'image': return <FaFileImage className="text-green-500 text-xl" />;
      case 'word': return <FaFileWord className="text-blue-500 text-xl" />;
      case 'excel': return <FaFileExcel className="text-green-600 text-xl" />;
      default: return <FaFileAlt className="text-gray-500 text-xl" />;
    }
  };

  const handleDownload = async (file, e) => {
    e.stopPropagation();
    try {
      const result = await downloadFile(file);
      if (result.success) Swal.fire({ icon: "success", title: "Download Started", text: `Downloading ${file.filename}`, timer: 1500, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: "error", title: "Download Failed", text: "Try again later." }); }
  };

  const handleDelete = async (file, e) => {
    e.stopPropagation();
    Swal.fire({
      title: "Delete file?", text: "This cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "#d33", confirmButtonText: "Delete"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const deleteResult = await deleteFile(file.id);
        if (deleteResult.success && onRefresh) onRefresh();
      }
    });
  };

  if (loading && files.length === 0) return <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"><div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div></div>;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Your Files</h2>
        <div className="flex gap-3">
          <select value={selectedFilter} onChange={(e) => setSelectedFilter(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2">
            <option value="all">All</option>
            <option value="pdf">PDF</option>
            <option value="image">Image</option>
          </select>
          <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 w-full" />
        </div>
      </div>

      {filteredFiles.length > 0 ? (
        <div className="space-y-3">
          {filteredFiles.map((file) => (
            <div key={file.id} className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer" onClick={() => onFilePreview(file)}>
              <div className="p-3 bg-blue-100 rounded-lg">{getFileIconComponent(file)}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{file.filename}</h3>
                <p className="text-sm text-gray-600">{new Date(file.uploaded_at).toLocaleDateString()} • {file.file_size || formatFileSize(0)}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={(e) => handleDownload(file, e)} className="p-2 text-gray-500 hover:text-green-600 rounded-lg"><FaDownload /></button>
                <button onClick={(e) => handleDelete(file, e)} className="p-2 text-gray-500 hover:text-red-600 rounded-lg"><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <MdOutlineCloudUpload className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No files found.</p>
        </div>
      )}
    </div>
  );
}

function FilePreviewModal({ file, onClose }) {
  const modalRef = useRef(null);
  const { downloadFile } = useFiles();
  useEffect(() => {
    const handleClickOutside = (event) => { if (modalRef.current && !modalRef.current.contains(event.target)) onClose(); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h3 className="font-semibold text-gray-800 truncate">{file.filename}</h3>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-600 rounded-lg"><MdClose size={24} /></button>
        </div>
        <div className="flex-1 p-6 overflow-auto flex justify-center items-center bg-gray-50">
          {file.file_icon === 'image' ? <img src={file.url} alt="Preview" className="max-w-full max-h-[50vh] rounded-lg" /> : <div className="text-center"><FaFileAlt className="text-6xl text-gray-400 mb-4 mx-auto" /><p>Preview not available</p></div>}
        </div>
        <div className="p-6 border-t border-gray-200 flex justify-end">
          <button onClick={() => { downloadFile(file); Swal.fire({ icon: "success", title: "Download Started", timer: 1000, showConfirmButton: false }); }} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700"><FaDownload /> Download</button>
        </div>
      </div>
    </div>
  );
}

export default Home;