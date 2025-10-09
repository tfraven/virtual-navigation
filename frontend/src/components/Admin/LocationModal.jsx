import { useState, useEffect } from "react";
import {
  X,
  MapPin,
  Building,
  Type,
  FileText,
  Image,
  Mic,
  Globe,
  Video,
  Upload,
  CheckCircle,
} from "lucide-react";
import { useAuth } from '../../contexts/AuthContext';
import { uploadImages, uploadAudio, uploadVideo, upload360Image } from '../../utils/cloudinaryUpload';

const LocationModal = ({ location, onSave, onClose }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: location?.name || "",
    category: location?.category || "academic",
    department: location?.department || "",
    description: location?.description || "",
    latitude: location?.coordinates?.latitude || "",
    longitude: location?.coordinates?.longitude || "",
    images: location?.images || [],
    audio: Array.isArray(location?.audio) ? location.audio : (location?.audio ? [location.audio] : []),
    video: location?.video || null,
    view360: location?.view360 || null,
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState('');
  const [uploadStatus, setUploadStatus] = useState({});
  const [perFileUploads, setPerFileUploads] = useState({ images: [], audio: [], video: null, view360: null });
  const [existingMedia, setExistingMedia] = useState({ images: [], audio: [], video: null, view360: null });
  const [fileDescriptions, setFileDescriptions] = useState({ images: [], audio: [], video: '', view360: '' });

  const categories = [
    { value: "academic", label: "Academic" },
    { value: "administration", label: "Administration" },
    { value: "research", label: "Research" },
    { value: "accommodation", label: "Accommodation" },
    { value: "dining", label: "Dining" },
    { value: "recreation", label: "Recreation" },
    { value: "events", label: "Events" },
  ];

  const departments = [
    "Administration",
    "Computer Science",
    "Agriculture",
    "Library",
    "Hostels",
    "Food Technology",
    "Animal Husbandry",
    "Plant Breeding & Genetics",
    "Agricultural Engineering",
    "Economics & Management",
    "Sports",
    "Events",
    "Dining Services",
  ];

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Location name is required";
    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    else if (formData.description.trim().length < 120)
      newErrors.description = "Description must be at least 120 characters";
    if (formData.latitude === '' || formData.latitude === null || formData.latitude === undefined) newErrors.latitude = "Latitude is required";
    if (formData.longitude === '' || formData.longitude === null || formData.longitude === undefined) newErrors.longitude = "Longitude is required";
    const latNum = parseFloat(formData.latitude);
    const lngNum = parseFloat(formData.longitude);
    if (!newErrors.latitude && (Number.isNaN(latNum) || latNum < -90 || latNum > 90)) newErrors.latitude = "Latitude must be a number between -90 and 90";
    if (!newErrors.longitude && (Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180)) newErrors.longitude = "Longitude must be a number between -180 and 180";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === "images") {
      const selected = Array.from(files);
      setFormData((prev) => ({ 
        ...prev, 
        images: [...prev.images, ...selected] // Append new files to existing ones
      }));
      setUploadStatus(prev => ({ ...prev, images: 'pending' }));
      setPerFileUploads(prev => ({
        ...prev,
        images: [...prev.images, ...selected.map(f => ({ name: f.name, status: 'pending' }))]
      }));
      // Initialize descriptions for new images
      setFileDescriptions(prev => ({
        ...prev,
        images: [...prev.images, ...selected.map(() => '')]
      }));
    } else if (name === 'audio') {
      const selected = Array.from(files);
      setFormData((prev) => ({ 
        ...prev, 
        audio: [...prev.audio, ...selected] // Append new files to existing ones
      }));
      setUploadStatus(prev => ({ ...prev, audio: 'pending' }));
      setPerFileUploads(prev => ({
        ...prev,
        audio: [...prev.audio, ...selected.map(f => ({ name: f.name, status: 'pending' }))]
      }));
      // Initialize descriptions for new audio files
      setFileDescriptions(prev => ({
        ...prev,
        audio: [...prev.audio, ...selected.map(() => '')]
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: files[0],
      }));
      setUploadStatus(prev => ({ ...prev, [name]: 'pending' }));
      setPerFileUploads(prev => ({ ...prev, [name]: files[0] ? { name: files[0].name, status: 'pending' } : null }));
      // Initialize description for single file
      if (files[0]) {
        setFileDescriptions(prev => ({
          ...prev,
          [name]: ''
        }));
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleDescriptionChange = (type, index, value) => {
    setFileDescriptions(prev => {
      const newDescriptions = { ...prev };
      if (type === 'images' || type === 'audio') {
        newDescriptions[type] = [...prev[type]];
        newDescriptions[type][index] = value;
      } else {
        newDescriptions[type] = value;
      }
      return newDescriptions;
    });
  };

  // Upload files to Cloudinary and return URLs
  const uploadFiles = async () => {
    const uploadData = { 
      ...formData
    };
    // Don't delete latitude/longitude fields as they're needed later

    try {
      // Upload images (only process File objects, not existing URLs)
      const newImageFiles = formData.images.filter(file => file instanceof File);
      if (newImageFiles.length > 0) {
        setUploadProgress('Compressing and uploading images...');
        setUploadStatus(prev => ({ ...prev, images: 'uploading' }));

        const imageUrls = [];
        for (let i = 0; i < newImageFiles.length; i++) {
          const file = newImageFiles[i];
          setPerFileUploads(prev => {
            const next = [...prev.images];
            next[i] = { name: file.name, status: 'uploading' };
            return { ...prev, images: next };
          });
          const urls = await uploadImages([file], (msg) => setUploadProgress(`Image ${i + 1}/${newImageFiles.length}: ${msg}`));
          imageUrls.push(urls[0]);
          setPerFileUploads(prev => {
            const next = [...prev.images];
            next[i] = { name: file.name, status: 'completed' };
            return { ...prev, images: next };
          });
        }
        uploadData.imageUrls = imageUrls;

        setUploadStatus(prev => ({ ...prev, images: 'completed' }));
      }

      // Upload audio (multiple) - only process File objects
      const newAudioFiles = formData.audio.filter(file => file instanceof File);
      if (newAudioFiles.length > 0) {
        setUploadProgress('Uploading audio...');
        setUploadStatus(prev => ({ ...prev, audio: 'uploading' }));
        const audioUrls = [];
        for (let i = 0; i < newAudioFiles.length; i++) {
          const file = newAudioFiles[i];
          setPerFileUploads(prev => {
            const next = [...prev.audio];
            next[i] = { name: file.name, status: 'uploading' };
            return { ...prev, audio: next };
          });
        
          const url = await uploadAudio(file, (msg) => setUploadProgress(`Audio ${i + 1}/${newAudioFiles.length}: ${msg}`));
          audioUrls.push(url);
          setPerFileUploads(prev => {
            const next = [...prev.audio];
            next[i] = { name: file.name, status: 'completed' };
            return { ...prev, audio: next };
          });
        }
        uploadData.audioUrls = audioUrls;

        setUploadStatus(prev => ({ ...prev, audio: 'completed' }));
      }

      // Upload video - only process File objects
      if (formData.video && formData.video instanceof File) {
        setUploadProgress('Uploading video...');
        setUploadStatus(prev => ({ ...prev, video: 'uploading' }));
        setPerFileUploads(prev => ({ ...prev, video: { name: formData.video.name, status: 'uploading' } }));
        const videoUrl = await uploadVideo(formData.video, (msg) => setUploadProgress(`Video: ${msg}`));
        uploadData.videoUrl = videoUrl;

        setUploadStatus(prev => ({ ...prev, video: 'completed' }));
        setPerFileUploads(prev => ({ ...prev, video: { name: prev.video?.name || 'video', status: 'completed' } }));
      }

      // Upload 360° image - only process File objects
      if (formData.view360 && formData.view360 instanceof File) {
        setUploadProgress('Uploading 360° image...');
        setUploadStatus(prev => ({ ...prev, view360: 'uploading' }));
        setPerFileUploads(prev => ({ ...prev, view360: { name: formData.view360.name, status: 'uploading' } }));
        const view360Url = await upload360Image(formData.view360, (msg) => setUploadProgress(`360°: ${msg}`));
        uploadData.view360Url = view360Url;

        setUploadStatus(prev => ({ ...prev, view360: 'completed' }));
        setPerFileUploads(prev => ({ ...prev, view360: { name: prev.view360?.name || '360 image', status: 'completed' } }));
      }

      // Always include descriptions, even if no new files were uploaded
      uploadData.imageDescriptions = fileDescriptions.images;
      uploadData.audioDescriptions = fileDescriptions.audio;
      uploadData.videoDescription = fileDescriptions.video;
      uploadData.view360Description = fileDescriptions.view360;

      console.log('📝 Upload data with descriptions:', {
        imageDescriptions: uploadData.imageDescriptions,
        audioDescriptions: uploadData.audioDescriptions,
        videoDescription: uploadData.videoDescription,
        view360Description: uploadData.view360Description
      });

      setUploadProgress('Upload completed!');
      return uploadData;

    } catch (error) {
      console.error('Upload error:', error);
      setUploadProgress(`Upload failed: ${error.message}`);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setUploadProgress('');

    try {
      // Upload files to Cloudinary first
      const uploadData = await uploadFiles();

      // Merge with existing when editing
      const payload = { 
        ...uploadData,
        name: formData.name,
        description: formData.description,
        department: formData.department,
        category: formData.category,
        coordinates: {
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude)
        }
      };
      if (location) {
        payload.imageUrls = (uploadData.imageUrls && uploadData.imageUrls.length > 0)
          ? [...existingMedia.images, ...uploadData.imageUrls]
          : [...existingMedia.images];
        payload.audioUrls = (uploadData.audioUrls && uploadData.audioUrls.length > 0)
          ? [...existingMedia.audio, ...uploadData.audioUrls]
          : [...existingMedia.audio];
        payload.videoUrl = uploadData.videoUrl != null ? uploadData.videoUrl : existingMedia.video || null;
        payload.view360Url = uploadData.view360Url != null ? uploadData.view360Url : existingMedia.view360 || null;
        
        // Use current descriptions from form (includes both existing and new)
        payload.imageDescriptions = fileDescriptions.images;
        payload.audioDescriptions = fileDescriptions.audio;
        payload.videoDescription = fileDescriptions.video;
        payload.view360Description = fileDescriptions.view360;
      }

      // Then save location with URLs
      await onSave(location ? payload : uploadData);
    } catch (error) {
      console.error("Error saving location:", error);
      const serverMsg = error?.response?.data?.message || error?.message || "Failed to save location";
      const serverErrors = error?.response?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length > 0) {
        const fieldErrors = {};
        serverErrors.forEach(err => {
          if (!err || !err.param) return;
          // Map nested path names to our field names
          if (err.param === 'coordinates.latitude') fieldErrors.latitude = err.msg || 'Invalid latitude';
          else if (err.param === 'coordinates.longitude') fieldErrors.longitude = err.msg || 'Invalid longitude';
          else if (err.param === 'name') fieldErrors.name = err.msg || 'Invalid name';
          else if (err.param === 'description') fieldErrors.description = err.msg || 'Invalid description';
          else if (err.param === 'department') fieldErrors.department = err.msg || 'Invalid department';
        });
        setErrors(prev => ({ ...prev, ...fieldErrors }));
        const joined = serverErrors.map(e => e.msg).filter(Boolean).join('\n');
        alert(joined || serverMsg);
      } else {
        alert(serverMsg);
      }
    } finally {
      setLoading(false);
      setUploadProgress('');
    }
  };

  useEffect(() => {
    // Lock body scroll while modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (location) {
      setExistingMedia({
        images: Array.isArray(location.images) ? [...location.images] : [],
        audio: Array.isArray(location.audio) ? [...location.audio] : (location.audio ? [location.audio] : []),
        video: location.video || null,
        view360: location.view360 || null
      });
      // Initialize existing descriptions
      setFileDescriptions({
        images: Array.isArray(location.imageDescriptions) ? [...location.imageDescriptions] : [],
        audio: Array.isArray(location.audioDescriptions) ? [...location.audioDescriptions] : [],
        video: location.videoDescription || '',
        view360: location.view360Description || ''
      });
    } else {
      setExistingMedia({ images: [], audio: [], video: null, view360: null });
      setFileDescriptions({ images: [], audio: [], video: '', view360: '' });
    }
    return () => { document.body.style.overflow = prevOverflow; };
  }, []);

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/80" onClick={onClose}></div>

      {/* Centered modal container */}
      <div className="relative z-10 h-full p-4 flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto">
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
              <MapPin className="text-white" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {location ? "Edit Location" : "Add New Location"}
            </h2>
            <p className="text-gray-600">Fill in the location details below</p>
          </div>

          <div className="card bg-white rounded-xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Location Information</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {location ? "Update location details" : "Create a new location"}
                </p>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 relative">
              {loading && (
                <div className="absolute inset-0 bg-white/60 rounded-xl flex items-center justify-center z-10">
                  <span className="flex items-center gap-2 text-gray-700">
                    <span className="animate-spin rounded-full h-5 w-5 border-2 border-gray-700 border-t-transparent"></span>
                    Saving....
                  </span>
                </div>
              )}
              {/* 2-column grid on md+, stacked on small screens */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Location Name */}
              <div>
              <label
                htmlFor="name"
                className="block text-sm font-bold text-gray-900 mb-2"
              >
                <MapPin className="inline w-4 h-4 mr-2 text-gray-600" />
                Location Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter location name"
                className={`w-full rounded-lg border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors ${errors.name ? "border-red-500" : "border-gray-300"
                  }`}
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <Type className="inline w-4 h-4 mr-1 text-gray-500" />
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3 py-2 text-sm ${errors.category ? "border-red-500" : "border-gray-300"
                  }`}
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-500 text-xs mt-1">{errors.category}</p>
              )}
            </div>

            {/* Department removed per requirement */}

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                <FileText className="inline w-4 h-4 mr-1 text-gray-500" />
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows="4"
                maxLength={500}
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter a detailed description"
                className={`w-full rounded-lg border px-3 py-2 text-sm resize-none ${errors.description ? "border-red-500" : "border-gray-300"
                  }`}
              ></textarea>
              <div className="flex justify-between items-center mt-1">
                {errors.description ? (
                  <p className="text-red-500 text-xs">{errors.description}</p>
                ) : (
                  <p className="text-gray-500 text-xs">
                    Provide a comprehensive description
                  </p>
                )}
                <span className="text-xs text-gray-400">
                  {formData.description.length}/500
                </span>
              </div>
            </div>

            {/* Latitude */}
            <div>
              <label
                htmlFor="latitude"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Latitude
              </label>
              <input
                type="number"
                step="any"
                id="latitude"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Enter latitude"
                className={`w-full rounded-lg border px-3 py-2 text-sm ${errors.latitude ? "border-red-500" : "border-gray-300"
                  }`}
              />
              {errors.latitude && (
                <p className="text-red-500 text-xs mt-1">{errors.latitude}</p>
              )}
            </div>

            {/* Longitude */}
            <div>
              <label
                htmlFor="longitude"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Longitude
              </label>
              <input
                type="number"
                step="any"
                id="longitude"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Enter longitude"
                className={`w-full rounded-lg border px-3 py-2 text-sm ${errors.longitude ? "border-red-500" : "border-gray-300"
                  }`}
              />
              {errors.longitude && (
                <p className="text-red-500 text-xs mt-1">{errors.longitude}</p>
              )}
            </div>

            {/* File Uploads */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Image className="inline w-4 h-4 mr-1 text-gray-500" />
                Gallery Images (multiple)
                {uploadStatus.images === 'completed' && <CheckCircle className="inline w-4 h-4 ml-2 text-green-500" />}
                {uploadStatus.images === 'uploading' && <Upload className="inline w-4 h-4 ml-2 text-blue-500 animate-spin" />}
              </label>
              {existingMedia.images?.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-2">
                  {existingMedia.images.map((url, idx) => (
                    <div key={`img-prev-${idx}`} className="relative group border rounded overflow-hidden">
                      <img src={url} alt="image" className="w-full h-24 object-cover" />
                      <button
                        type="button"
                        className="absolute top-1 right-1 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100"
                        onClick={() => setExistingMedia(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <input
                type="file"
                name="images"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">Upload multiple photos for this location gallery.</p>
              
              {/* Image Descriptions */}
              {formData.images && formData.images.length > 0 && (
                <div className="mt-3 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Image Descriptions</label>
                  {formData.images.map((file, index) => (
                    <div key={index} className="flex gap-2">
                      <span className="text-xs text-gray-500 mt-2 w-20 truncate">{file.name}</span>
                      <input
                        type="text"
                        placeholder="Enter description for this image"
                        value={fileDescriptions.images[index] || ''}
                        onChange={(e) => handleDescriptionChange('images', index, e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Mic className="inline w-4 h-4 mr-1 text-gray-500" />
                Audio Narration (multiple)
                {uploadStatus.audio === 'completed' && <CheckCircle className="inline w-4 h-4 ml-2 text-green-500" />}
                {uploadStatus.audio === 'uploading' && <Upload className="inline w-4 h-4 ml-2 text-blue-500 animate-spin" />}
              </label>
              {existingMedia.audio?.length > 0 && (
                <div className="space-y-1 mb-2">
                  {existingMedia.audio.map((url, idx) => (
                    <div key={`aud-prev-${idx}`} className="flex items-center justify-between border rounded px-2 py-1 text-xs">
                      <span className="truncate max-w-[70%]">{url}</span>
                      <button type="button" className="text-red-600 hover:underline" onClick={() => setExistingMedia(prev => ({ ...prev, audio: prev.audio.filter((_, i) => i !== idx) }))}>Delete</button>
                    </div>
                  ))}
                </div>
              )}
              <input
                type="file"
                name="audio"
                accept="audio/*"
                multiple
                onChange={handleFileChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">MP3/WAV recommended. You can upload multiple audio files.</p>
              
              {/* Audio Descriptions */}
              {formData.audio && formData.audio.length > 0 && (
                <div className="mt-3 space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Audio Descriptions</label>
                  {formData.audio.map((file, index) => (
                    <div key={index} className="flex gap-2">
                      <span className="text-xs text-gray-500 mt-2 w-20 truncate">{file.name}</span>
                      <input
                        type="text"
                        placeholder="Enter description for this audio"
                        value={fileDescriptions.audio[index] || ''}
                        onChange={(e) => handleDescriptionChange('audio', index, e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Video className="inline w-4 h-4 mr-1 text-gray-500" />
                360° Video
                {uploadStatus.video === 'completed' && <CheckCircle className="inline w-4 h-4 ml-2 text-green-500" />}
                {uploadStatus.video === 'uploading' && <Upload className="inline w-4 h-4 ml-2 text-blue-500 animate-spin" />}
              </label>
              {existingMedia.video && (
                <div className="flex items-center justify-between mb-2 text-xs border rounded px-2 py-1">
                  <span className="truncate max-w-[70%]">{existingMedia.video}</span>
                  <button type="button" className="text-red-600 hover:underline" onClick={() => setExistingMedia(prev => ({ ...prev, video: null }))}>Delete</button>
                </div>
              )}
              <input
                type="file"
                name="video"
                accept="video/*"
                onChange={handleFileChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">Upload an equirectangular 360 video for immersive view. Re-upload to replace.</p>
              
              {/* Video Description */}
              {formData.video && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Video Description</label>
                  <input
                    type="text"
                    placeholder="Enter description for this video"
                    value={fileDescriptions.video || ''}
                    onChange={(e) => handleDescriptionChange('video', 0, e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Globe className="inline w-4 h-4 mr-1 text-gray-500" />
                360° Panorama Image
                {uploadStatus.view360 === 'completed' && <CheckCircle className="inline w-4 h-4 ml-2 text-green-500" />}
                {uploadStatus.view360 === 'uploading' && <Upload className="inline w-4 h-4 ml-2 text-blue-500 animate-spin" />}
              </label>
              {existingMedia.view360 && (
                <div className="relative group border rounded overflow-hidden mb-2">
                  <img src={existingMedia.view360} alt="360" className="w-full h-24 object-cover" />
                  <button type="button" className="absolute top-1 right-1 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100" onClick={() => setExistingMedia(prev => ({ ...prev, view360: null }))}>Delete</button>
                </div>
              )}
              <input
                type="file"
                name="view360"
                accept="image/*,.mp4,.webm"
                onChange={handleFileChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">Upload a 360 equirectangular image for fallback if no video.</p>
              
              {/* 360° Image Description */}
              {formData.view360 && (
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">360° Image Description</label>
                  <input
                    type="text"
                    placeholder="Enter description for this 360° image"
                    value={fileDescriptions.view360 || ''}
                    onChange={(e) => handleDescriptionChange('view360', 0, e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>

            {/* Upload Progress */}
            {(uploadProgress || uploadStatus.images === 'uploading' || uploadStatus.audio === 'uploading' || uploadStatus.video === 'uploading' || uploadStatus.view360 === 'uploading') && (
              <div className="space-y-2">
                {uploadProgress && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center">
                      <Upload className="w-4 h-4 text-blue-500 mr-2" />
                      <span className="text-sm text-blue-700">{uploadProgress}</span>
                    </div>
                  </div>
                )}
                {/* Per-file status */}
                {perFileUploads.images?.length > 0 && (
                  <div className="text-xs">
                    {perFileUploads.images.map((f, i) => (
                      <div key={`img-${i}`} className="flex items-center gap-2">
                        <span>{f.name}</span>
                        <span className={f.status === 'completed' ? 'text-green-600' : f.status === 'uploading' ? 'text-blue-600' : 'text-gray-500'}>({f.status})</span>
                      </div>
                    ))}
                  </div>
                )}
                {perFileUploads.audio?.length > 0 && (
                  <div className="text-xs">
                    {perFileUploads.audio.map((f, i) => (
                      <div key={`aud-${i}`} className="flex items-center gap-2">
                        <span>{f.name}</span>
                        <span className={f.status === 'completed' ? 'text-green-600' : f.status === 'uploading' ? 'text-blue-600' : 'text-gray-500'}>({f.status})</span>
                      </div>
                    ))}
                  </div>
                )}
                {perFileUploads.video && (
                  <div className="text-xs flex items-center gap-2">
                    <span>{perFileUploads.video.name}</span>
                    <span className={perFileUploads.video.status === 'completed' ? 'text-green-600' : perFileUploads.video.status === 'uploading' ? 'text-blue-600' : 'text-gray-500'}>({perFileUploads.video.status})</span>
                  </div>
                )}
                {perFileUploads.view360 && (
                  <div className="text-xs flex items-center gap-2">
                    <span>{perFileUploads.view360.name}</span>
                    <span className={perFileUploads.view360.status === 'completed' ? 'text-green-600' : perFileUploads.view360.status === 'uploading' ? 'text-blue-600' : 'text-gray-500'}>({perFileUploads.view360.status})</span>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="md:col-span-2 flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="w-1/2 px-4 py-2 border rounded-lg text-sm font-medium text-white hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-1/2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition disabled:opacity-70"
              >
                {loading ? "Saving..." : location ? "Update Location" : "Create Location"}
              </button>
            </div>
          </div>
          </form>
        </div>
      </div>
    </div>
    </div>
  );
};

export default LocationModal;
