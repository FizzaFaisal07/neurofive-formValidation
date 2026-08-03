const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500', 'http://localhost:3000'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const cleanName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
        cb(null, 'profile-' + uniqueSuffix + path.extname(cleanName));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG, GIF, and WEBP images are allowed'), false);
    }
};

// Set max file size (10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const upload = multer({
    storage: storage,
    limits: {
        fileSize: MAX_FILE_SIZE
    },
    fileFilter: fileFilter
});

// Server-side validation function
const validateFormData = (data) => {
    const errors = {};

    // 1. Full Name
    if (!data.fullName || data.fullName.trim().length === 0) {
        errors.fullName = 'Full name is required';
    } else if (data.fullName.trim().length < 2) {
        errors.fullName = 'Full name must be at least 2 characters long';
    } else if (data.fullName.trim().length > 50) {
        errors.fullName = 'Full name cannot exceed 50 characters';
    } else if (!/^[A-Za-z\s\-']+$/.test(data.fullName.trim())) {
        errors.fullName = 'Name can only contain letters, spaces, hyphens, and apostrophes';
    } else if (/\d/.test(data.fullName.trim())) {
        errors.fullName = 'Name cannot contain numbers';
    }

    // 2. Email
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!data.email || data.email.trim().length === 0) {
        errors.email = 'Email address is required';
    } else if (!emailRegex.test(data.email.trim())) {
        errors.email = 'Please enter a valid email address (e.g., name@domain.com)';
    } else if (data.email.trim().length > 100) {
        errors.email = 'Email address cannot exceed 100 characters';
    }

    // 3. Password
    if (!data.password || data.password.length === 0) {
        errors.password = 'Password is required';
    } else if (data.password.length < 8) {
        errors.password = 'Password must be at least 8 characters long';
    } else if (!/\d/.test(data.password)) {
        errors.password = 'Password must contain at least one number (0-9)';
    } else if (!/[A-Z]/.test(data.password)) {
        errors.password = 'Password must contain at least one uppercase letter (A-Z)';
    } else if (!/[a-z]/.test(data.password)) {
        errors.password = 'Password must contain at least one lowercase letter (a-z)';
    } else if (/\s/.test(data.password)) {
        errors.password = 'Password cannot contain spaces';
    }

    // 4. Date of Birth
    if (!data.dob) {
        errors.dob = 'Date of birth is required';
    } else {
        const dobDate = new Date(data.dob);
        const today = new Date();
        
        if (isNaN(dobDate.getTime())) {
            errors.dob = 'Please select a valid date';
        } else {
            let age = today.getFullYear() - dobDate.getFullYear();
            const monthDiff = today.getMonth() - dobDate.getMonth();
            const dayDiff = today.getDate() - dobDate.getDate();
            
            if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
                age--;
            }
            
            if (age < 18) {
                errors.dob = `You must be at least 18 years old. You are ${age} years old.`;
            } else if (age > 120) {
                errors.dob = 'Please enter a valid date of birth (age cannot exceed 120 years)';
            }
        }
    }

    // 5. Country
    const validCountries = ['af', 'al', 'dz', 'as', 'ad', 'ao', 'ai', 'ag', 'ar', 'am', 'aw', 'au', 'at', 'az', 'bs', 'bh', 'bd', 'bb', 'by', 'be', 'bz', 'bj', 'bm', 'bt', 'bo', 'ba', 'bw', 'br', 'bn', 'bg', 'bf', 'bi', 'kh', 'cm', 'ca', 'cv', 'ky', 'cf', 'td', 'cl', 'cn', 'co', 'km', 'cg', 'ck', 'cr', 'ci', 'hr', 'cu', 'cy', 'cz', 'dk', 'dj', 'dm', 'do', 'ec', 'eg', 'sv', 'gq', 'er', 'ee', 'et', 'fk', 'fo', 'fj', 'fi', 'fr', 'gf', 'pf', 'ga', 'gm', 'ge', 'de', 'gh', 'gi', 'gr', 'gl', 'gd', 'gp', 'gu', 'gt', 'gn', 'gw', 'gy', 'ht', 'hn', 'hk', 'hu', 'is', 'in', 'id', 'ir', 'iq', 'ie', 'il', 'it', 'jm', 'jp', 'jo', 'kz', 'ke', 'ki', 'kr', 'kw', 'kg', 'la', 'lv', 'lb', 'ls', 'lr', 'ly', 'li', 'lt', 'lu', 'mo', 'mk', 'mg', 'mw', 'my', 'mv', 'ml', 'mt', 'mh', 'mq', 'mr', 'mu', 'mx', 'fm', 'md', 'mc', 'mn', 'me', 'ms', 'ma', 'mz', 'mm', 'na', 'nr', 'np', 'nl', 'nc', 'nz', 'ni', 'ne', 'ng', 'nu', 'nf', 'mp', 'no', 'om', 'pk', 'pw', 'pa', 'pg', 'py', 'pe', 'ph', 'pl', 'pt', 'pr', 'qa', 're', 'ro', 'ru', 'rw', 'ws', 'sm', 'sa', 'sn', 'rs', 'sc', 'sl', 'sg', 'sk', 'si', 'sb', 'za', 'es', 'lk', 'sd', 'sr', 'sz', 'se', 'ch', 'sy', 'tw', 'tj', 'tz', 'th', 'tg', 'to', 'tt', 'tn', 'tr', 'tm', 'tc', 'tv', 'ug', 'ua', 'ae', 'gb', 'us', 'uy', 'uz', 'vu', 'va', 've', 'vn', 'wf', 'ye', 'zm', 'zw'];
    
    if (!data.country || data.country === '') {
        errors.country = 'Please select a country from the dropdown';
    } else if (!validCountries.includes(data.country)) {
        errors.country = 'Please select a valid country from the list';
    }

    // 6. Bio
    if (data.bio && data.bio.length > 500) {
        errors.bio = 'Bio cannot exceed 500 characters';
    }

    return errors;
};

// POST endpoint
app.post('/api/submit', upload.single('profileImage'), (req, res) => {
    try {
        const formData = req.body;
        const file = req.file;

        console.log('Received form data:', formData);
        console.log('Received file:', file ? file.filename : 'No file');
        console.log('File size:', file ? file.size : 'No file');

        const validationErrors = validateFormData(formData);

        // File validation - FIXED HERE
        if (!file) {
            validationErrors.profileImage = 'Profile image is required';
        } else {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.mimetype)) {
                validationErrors.profileImage = 'Please upload a valid image (JPEG, PNG, GIF, WEBP)';
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            } else if (file.size > MAX_FILE_SIZE) {  // ← FIXED: Using MAX_FILE_SIZE constant
                const sizeInMB = (file.size / 1024 / 1024).toFixed(2);
                const maxInMB = (MAX_FILE_SIZE / 1024 / 1024).toFixed(0);
                validationErrors.profileImage = `Image size ${sizeInMB}MB exceeds ${maxInMB}MB limit`;
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            }
        }

        if (Object.keys(validationErrors).length > 0) {
            if (file && fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
            return res.status(400).json({
                success: false,
                errors: validationErrors
            });
        }

        const responseData = {
            success: true,
            message: 'Form submitted successfully! 🎉',
            data: {
                fullName: formData.fullName.trim(),
                email: formData.email.trim().toLowerCase(),
                dob: formData.dob,
                country: formData.country,
                bio: formData.bio ? formData.bio.trim() : '',
                profileImage: file ? `/uploads/${file.filename}` : null,
                submittedAt: new Date().toISOString()
            }
        };

        res.status(200).json(responseData);

    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({
            success: false,
            message: 'An unexpected error occurred. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        server: 'Running'
    });
});

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'FILE_TOO_LARGE') {
            const maxMB = (MAX_FILE_SIZE / 1024 / 1024).toFixed(0);
            return res.status(400).json({
                success: false,
                errors: {
                    profileImage: `File size is too large. Maximum size is ${maxMB}MB`
                }
            });
        }
        return res.status(400).json({
            success: false,
            errors: {
                profileImage: err.message
            }
        });
    }
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Uploads directory: ${uploadDir}`);
    console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📸 Max file size: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
});