import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const UploadPage = () => {
  const navigate = useNavigate();
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Create preview
    const preview = URL.createObjectURL(file);
    setImagePreview(preview);
    setIsUploading(true);
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API}/upload-xray`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadedImage(response.data);
      setUploadSuccess(true);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image. Please try again.');
      setImagePreview(null);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.dcm']
    },
    maxFiles: 1
  });

  const handleContinue = () => {
    if (uploadedImage) {
      const sessionId = uuidv4();
      navigate(`/chat/${sessionId}`, {
        state: { imageId: uploadedImage.image_id }
      });
    }
  };

  return (
    <div className="min-h-screen relative">
      <div className="container mx-auto px-6 py-12 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-12"
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="text-cyan-400 hover:text-cyan-300"
            data-testid="back-btn"
          >
            <ArrowLeft className="mr-2 w-5 h-5" />
            Back
          </Button>
          <h1 className="text-3xl font-bold neon-glow">Upload Chest X-Ray</h1>
          <div className="w-24" />
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Upload Zone */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div
              {...getRootProps()}
              className={`dropzone p-16 text-center ${
                isDragActive ? 'active' : ''
              }`}
              data-testid="dropzone"
            >
              <input {...getInputProps()} data-testid="file-input" />
              
              {!imagePreview && (
                <div>
                  <Upload className="w-20 h-20 mx-auto mb-6 text-cyan-400 opacity-60" />
                  <h3 className="text-2xl font-semibold mb-3">
                    {isDragActive ? 'Drop image here' : 'Drag & drop X-ray image'}
                  </h3>
                  <p className="text-slate-400 mb-6">or click to browse files</p>
                  <p className="text-sm text-slate-500">Supports: PNG, JPG, JPEG, DICOM</p>
                </div>
              )}

              {imagePreview && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative"
                  >
                    <div className="xray-viewer mb-6">
                      <img src={imagePreview} alt="X-ray preview" className="max-h-96 mx-auto" />
                    </div>
                    
                    {isUploading && (
                      <div className="flex items-center justify-center gap-3">
                        <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
                        <span className="text-lg">Uploading...</span>
                      </div>
                    )}

                    {uploadSuccess && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center justify-center gap-3 text-green-400"
                      >
                        <CheckCircle className="w-6 h-6" />
                        <span className="text-lg">Upload successful!</span>
                      </motion.div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </motion.div>

          {/* Continue Button */}
          {uploadSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 text-center"
            >
              <Button
                onClick={handleContinue}
                className="btn-medical text-lg px-8 py-6"
                size="lg"
                data-testid="continue-btn"
              >
                Continue to Analysis
              </Button>
            </motion.div>
          )}

          {/* Instructions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-12 glass-panel p-8"
          >
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-cyan-400" />
              Image Guidelines
            </h3>
            <ul className="space-y-2 text-slate-400">
              <li>• Upload clear, high-quality chest X-ray images (PA or AP view)</li>
              <li>• Supported formats: PNG, JPG, JPEG, DICOM</li>
              <li>• Image should be properly oriented and unobstructed</li>
              <li>• For best results, use images from standardized medical imaging systems</li>
            </ul>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;