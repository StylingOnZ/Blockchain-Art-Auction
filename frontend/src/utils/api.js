import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const uploadArtImage = async (imageFile, metadata) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('title', metadata.title);
  formData.append('description', metadata.description);
  formData.append('artist', metadata.artist);

  try {
    const response = await axios.post(`${API_URL}/api/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

export const getAllArt = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/art`);
    return response.data;
  } catch (error) {
    console.error('Error fetching art:', error);
    throw error;
  }
};

export const getArtById = async (artId) => {
  try {
    const response = await axios.get(`${API_URL}/api/art/${artId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching art:', error);
    throw error;
  }
};

export const getImageUrl = (path) => {
  if (!path) return '';
  
  // If it's already a full HTTP/HTTPS URL, return as is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  
  // If it's an IPFS URL (ipfs://), convert to gateway URL
  if (path.startsWith('ipfs://')) {
    const hash = path.replace('ipfs://', '');
    return `https://gateway.pinata.cloud/ipfs/${hash}`;
  }
  
  // If it's a relative path (legacy), prepend API_URL
  return `${API_URL}${path}`;
};

// User Profile APIs
export const getUserProfile = async (address) => {
  try {
    const response = await axios.get(`${API_URL}/api/profile/${address}`);
    return response.data.data;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

export const updateUserProfile = async (address, profileData) => {
  const response = await axios.post(`${API_URL}/api/profile/${address}`, profileData);
  return response.data.data;
};

export const getBatchProfiles = async (addresses) => {
  try {
    const response = await axios.post(`${API_URL}/api/profiles/batch`, { addresses });
    return response.data.data;
  } catch (error) {
    console.error('Error getting batch profiles:', error);
    return {};
  }
};
