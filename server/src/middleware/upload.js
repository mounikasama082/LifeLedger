const multer = require('multer')
const path = require('path')
const fs = require('fs')
const cloudinary = require('cloudinary').v2

// Ensure server/uploads folder exists locally
const uploadDir = path.join(__dirname, '../../uploads')
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir)
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
    }
})

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } // Limit files to 10MB
})

// Configure Cloudinary if environment keys are present
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    })
}

// Upload helper service (hybrid Cloudinary / local fallback)
const handleFileUpload = async (file) => {
    // If Cloudinary keys are present, upload file to Cloudinary and delete local temp copy
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
        try {
            const result = await cloudinary.uploader.upload(file.path, {
                folder: 'lifeledger',
                resource_type: 'auto'
            })
            fs.unlinkSync(file.path) // Remove local temp file
            return {
                url: result.secure_url,
                fileName: file.originalname,
                fileType: file.mimetype,
                fileSize: file.size
            }
        } catch (err) {
            console.error('Cloudinary upload failed, using local storage fallback:', err)
        }
    }

    // Otherwise, fallback to serving locally
    const fileUrl = `http://localhost:5000/uploads/${file.filename}`
    return {
        url: fileUrl,
        fileName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size
    }
}

module.exports = {
    upload,
    handleFileUpload
}
