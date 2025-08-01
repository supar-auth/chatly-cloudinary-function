const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');
const crypto = require('crypto');

admin.initializeApp();

const cloudinaryConfig = functions.config().cloudinary;

exports.fetchGallery = functions.https.onRequest(async (req, res) => {
  try {
    const cloudName = cloudinaryConfig.cloud_name;
    const apiKey = cloudinaryConfig.api_key;
    const apiSecret = cloudinaryConfig.api_secret;
    const folder = req.query.folder || '';

    const timestamp = Math.floor(Date.now() / 1000);

    // Prepare parameters for signature
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}&type=upload`;
    const toSign = paramsToSign + apiSecret;

    // Create SHA1 signature
    const signature = crypto.createHash('sha1').update(toSign).digest('hex');

    // Build URL
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/resources/image?${paramsToSign}&api_key=${apiKey}&signature=${signature}`;

    // Fetch resources from Cloudinary
    const response = await axios.get(url);

    if (response.status === 200) {
      res.status(200).json(response.data);
    } else {
      res.status(response.status).send('Failed to fetch gallery from Cloudinary');
    }
  } catch (error) {
    console.error('Error fetching gallery:', error);
    res.status(500).send('Internal Server Error');
  }
});
