import axios from "axios";

// Backend base URL — configured via VITE_API_BASE_URL in frontend/.env
const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/api`,
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 60000,
});

// Add request interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error("API Error:", error.response.data);
      
      // Handle validation errors (422)
      if (error.response.status === 422 && error.response.data.detail) {
        const details = error.response.data.detail;
        if (Array.isArray(details)) {
          const messages = details.map(d => `${d.loc?.join('.')} - ${d.msg}`).join(', ');
          throw new Error(`Validation error: ${messages}`);
        }
      }
      
      throw new Error(error.response.data.detail || error.response.data.message || "Server error occurred");
    } else if (error.request) {
      // Request made but no response
      console.error("Network Error:", error.request);
      throw new Error("Network error - please check if backend is running");
    } else {
      console.error("Error:", error.message);
      throw error;
    }
  }
);

// Upload document
export const uploadDocument = async (formData) => {
  try {
    // Don't set Content-Type header - let browser set it with boundary
    const response = await API.post("/upload/document", formData);
    return response.data;
  } catch (error) {
    console.error("Upload error details:", error.response?.data);
    throw error;
  }
};

// Run plagiarism analysis
export const detectPlagiarism = async (submissionId) => {
  const response = await API.post(`/analysis/detect/${submissionId}`);
  return response.data;
};

// Alias for backward compatibility
export const analyzeDocument = detectPlagiarism;

// Get submission details
export const getSubmission = async (submissionId) => {
  const response = await API.get(`/upload/submission/${submissionId}`);
  return response.data;
};

// Get all submissions
export const getSubmissions = async (batchId = null) => {
  const params = batchId ? { batch_id: batchId } : {};
  const response = await API.get("/upload/submissions", { params });
  return response.data;
};

// Get statistics
export const getStatistics = async (batchId = null) => {
  const params = batchId ? { batch_id: batchId } : {};
  const response = await API.get("/analysis/stats", { params });
  return response.data;
};

// Fetch network graph data
export const getNetworkGraph = async (batchId = null) => {
  const params = batchId ? { batch_id: batchId } : {};
  const response = await API.get("/analysis/network", { params });
  return response.data;
};

// Generate PDF report
export const generateReport = async (submissionId) => {
  const response = await API.get(`/reports/generate/${submissionId}`, {
    responseType: "blob",
  });
  return response.data;
};

// Compare students in batch
export const compareStudents = async (batchId) => {
  const response = await API.get("/students/compare", {
    params: { batch_id: batchId },
  });
  return response.data;
};

// Save detection settings
export const saveSettings = async (settings) => {
  const response = await API.post("/analysis/settings", settings);
  return response.data;
};

// Get current settings
export const getSettings = async () => {
  const response = await API.get("/analysis/settings");
  return response.data;
};

// Delete a submission
export const deleteSubmission = async (submissionId) => {
  const response = await API.delete(`/upload/submission/${submissionId}`);
  return response.data;
};
