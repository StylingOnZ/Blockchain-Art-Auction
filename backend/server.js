const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists (for temporary files if needed)
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads (using memory storage for IPFS)
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// In-memory storage for art metadata (in production, use a database)
let artMetadata = [];
let comments = {}; // { auctionId: [comments] }
let commentCounter = 0;
let userProfiles = {}; // { address: { name, avatar, bio } }

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Art Auction Backend API' });
});

// Upload art image to IPFS via Pinata
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { title, description, artist } = req.body;
    
    // Check if Pinata credentials are configured
    if (!process.env.PINATA_API_KEY || !process.env.PINATA_SECRET_KEY) {
      console.error('Pinata credentials not configured');
      return res.status(500).json({ error: 'IPFS storage not configured. Please set PINATA_API_KEY and PINATA_SECRET_KEY in .env file' });
    }

    // Upload image to IPFS via Pinata
    const formData = new FormData();
    formData.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });

    // Add metadata
    const metadata = JSON.stringify({
      name: title || 'Untitled',
      keyvalues: {
        artist: artist || 'Unknown',
        description: description || ''
      }
    });
    formData.append('pinataMetadata', metadata);

    const pinataResponse = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        headers: {
          'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
          'pinata_api_key': process.env.PINATA_API_KEY,
          'pinata_secret_api_key': process.env.PINATA_SECRET_KEY
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );

    const ipfsHash = pinataResponse.data.IpfsHash;
    const ipfsUrl = `ipfs://${ipfsHash}`;
    const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;

    const artData = {
      id: Date.now().toString(),
      title: title || 'Untitled',
      description: description || '',
      artist: artist || 'Unknown',
      imageUrl: ipfsUrl,
      gatewayUrl: gatewayUrl,
      ipfsHash: ipfsHash,
      uploadedAt: new Date().toISOString()
    };

    artMetadata.push(artData);

    console.log(`Image uploaded to IPFS: ${ipfsHash}`);

    res.json({
      success: true,
      data: artData,
      tokenURI: JSON.stringify(artData)
    });
  } catch (error) {
    console.error('Upload error:', error);
    const errorMsg = error.response?.data?.error || error.message || 'Failed to upload file to IPFS';
    res.status(500).json({ error: errorMsg });
  }
});

// Get all art metadata
app.get('/api/art', (req, res) => {
  res.json({ success: true, data: artMetadata });
});

// Get specific art metadata
app.get('/api/art/:id', (req, res) => {
  const art = artMetadata.find(a => a.id === req.params.id);
  if (art) {
    res.json({ success: true, data: art });
  } else {
    res.status(404).json({ error: 'Art not found' });
  }
});

// Get comments for an auction
app.get('/api/comments/:auctionId', (req, res) => {
  const { auctionId } = req.params;
  const auctionComments = comments[auctionId] || [];
  res.json({ success: true, data: auctionComments });
});

// Add comment to an auction
app.post('/api/comments/:auctionId', (req, res) => {
  try {
    const { auctionId } = req.params;
    const { text, author, authorAddress } = req.body;

    if (!text || !author || !authorAddress) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    commentCounter += 1;
    const comment = {
      id: `${Date.now()}-${commentCounter}`,
      text,
      author,
      authorAddress,
      timestamp: new Date().toISOString(),
      likes: 0
    };

    if (!comments[auctionId]) {
      comments[auctionId] = [];
    }

    comments[auctionId].unshift(comment); // Add to beginning
    res.json({ success: true, data: comment });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ error: 'Failed to add comment' });
  }
});

// Like a comment
app.post('/api/comments/:auctionId/:commentId/like', (req, res) => {
  try {
    const { auctionId, commentId } = req.params;
    const auctionComments = comments[auctionId];

    if (!auctionComments) {
      return res.status(404).json({ error: 'Auction not found' });
    }

    const comment = auctionComments.find(c => c.id === commentId);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    comment.likes += 1;
    res.json({ success: true, data: comment });
  } catch (error) {
    console.error('Error liking comment:', error);
    res.status(500).json({ error: 'Failed to like comment' });
  }
});

// User Profile endpoints
// Get user profile by address
app.get('/api/profile/:address', (req, res) => {
  try {
    const { address } = req.params;
    const profile = userProfiles[address.toLowerCase()] || null;
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update user profile
app.post('/api/profile/:address', (req, res) => {
  try {
    const { address } = req.params;
    const { name, bio } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }

    if (name.length > 50) {
      return res.status(400).json({ error: 'Name must be less than 50 characters' });
    }

    const profile = {
      address: address.toLowerCase(),
      name: name.trim(),
      bio: bio ? bio.trim() : '',
      updatedAt: new Date().toISOString()
    };

    userProfiles[address.toLowerCase()] = profile;
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get multiple profiles (for batch lookup)
app.post('/api/profiles/batch', (req, res) => {
  try {
    const { addresses } = req.body;
    
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ error: 'Addresses must be an array' });
    }

    const profiles = {};
    addresses.forEach(addr => {
      const profile = userProfiles[addr.toLowerCase()];
      if (profile) {
        profiles[addr.toLowerCase()] = profile;
      }
    });

    res.json({ success: true, data: profiles });
  } catch (error) {
    console.error('Error getting profiles:', error);
    res.status(500).json({ error: 'Failed to get profiles' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
