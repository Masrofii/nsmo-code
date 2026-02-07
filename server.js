const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { put, list, del } = require('@vercel/blob');
const basicAuth = require('express-basic-auth');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Determine storage mode: 'blob' (for Vercel) or 'local' (for development)
const STORAGE_MODE = process.env.BLOB_READ_WRITE_TOKEN ? 'blob' : 'local';

console.log(`Running in ${STORAGE_MODE} storage mode.`);

// Configure basic authentication for the upload functionality
const auth = basicAuth({
    users: { 'admin': 'mmm@711' },
    challenge: true,
    realm: 'Secure Upload Area',
});

// Configure multer
let upload;
if (STORAGE_MODE === 'blob') {
    // Use memory storage for Vercel Blob (file is in buffer)
    upload = multer({ storage: multer.memoryStorage() });
} else {
    // Use disk storage for local development
    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            if (!fs.existsSync('public')) {
                fs.mkdirSync('public');
            }
            cb(null, 'public/')
        },
        filename: function (req, file, cb) {
            const originalName = file.originalname;
            if (!originalName.match(/\.(htm|html)$/i)) {
                return cb(new Error('Only HTML files are allowed!'), false);
            }
            cb(null, originalName);
        }
    });
    upload = multer({ storage: storage });
}

// Serve static files from 'public' directory
app.use(express.static('public'));

// Helper function to get files
async function getFiles() {
    if (STORAGE_MODE === 'blob') {
        try {
            const { blobs } = await list();
            // Filter only HTML files and return standardized format
            return blobs
                .filter(blob => blob.pathname.match(/\.(htm|html)$/i))
                .map(blob => ({
                    name: blob.pathname,
                    url: blob.url,
                    uploadedAt: blob.uploadedAt
                }));
        } catch (error) {
            console.error('Error listing blobs:', error);
            return [];
        }
    } else {
        // Local filesystem mode
        const directoryPath = path.join(__dirname, 'public');
        if (!fs.existsSync(directoryPath)) {
            return [];
        }

        return new Promise((resolve, reject) => {
            fs.readdir(directoryPath, (err, files) => {
                if (err) return resolve([]);

                const fileList = files
                    .filter(file =>
                        (file.endsWith('.htm') || file.endsWith('.html')) &&
                        file !== 'index.html' &&
                        file !== 'upload.html'
                    )
                    .map(file => ({
                        name: file,
                        url: file, // For local, URL is just the filename (relative path)
                        uploadedAt: fs.statSync(path.join(directoryPath, file)).mtime
                    }));

                resolve(fileList);
            });
        });
    }
}

// Endpoint to list HTML files (Public)
app.get('/api/files', async (req, res) => {
    try {
        const files = await getFiles();
        res.json(files);
    } catch (error) {
        res.status(500).send('Error retrieving files');
    }
});

// Protected upload page
app.get('/upload.html', auth, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'upload.html'));
});

// Protected upload API endpoint
app.post('/upload', auth, upload.single('htmlFile'), async (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }

    try {
        if (STORAGE_MODE === 'blob') {
            // Check file type manually since we use memory storage
            if (!req.file.originalname.match(/\.(htm|html)$/i)) {
                return res.status(400).send('Only HTML files are allowed!');
            }

            // Upload to Vercel Blob
            const blob = await put(req.file.originalname, req.file.buffer, {
                access: 'public',
            });

            console.log(`Blob uploaded: ${blob.url}`);
        }
        // For local mode, multer diskStorage already saved the file

        res.redirect('/');
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).send('Error uploading file.');
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
