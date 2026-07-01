const Document = require('../models/Document')
const { handleFileUpload } = require('../middleware/upload')
const fs = require('fs')
const path = require('path')

// Fetch all documents for a user
const getDocuments = async (req, res) => {
    try {
        const documents = await Document.find({ userId: req.user.id }).sort({ createdAt: -1 })
        res.json({ success: true, documents })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching documents' })
    }
}

// Upload a document
const uploadDocument = async (req, res) => {
    try {
        const { title, category } = req.body
        if (!title || !category) {
            if (req.file) fs.unlinkSync(req.file.path)
            return res.status(400).json({ success: false, message: 'Title and Category are required' })
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please select a file to upload' })
        }

        const fileInfo = await handleFileUpload(req.file)

        const document = await Document.create({
            userId: req.user.id,
            title,
            category,
            fileUrl: fileInfo.url,
            fileType: fileInfo.fileType,
            fileSize: fileInfo.fileSize,
            fileName: fileInfo.fileName
        })

        res.status(201).json({ success: true, document })
    } catch (err) {
        console.error(err)
        if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path)
        res.status(500).json({ success: false, message: 'Server error uploading document' })
    }
}

// Delete a document
const deleteDocument = async (req, res) => {
    try {
        const document = await Document.findOne({ _id: req.params.id, userId: req.user.id })

        if (!document) {
            return res.status(404).json({ success: false, message: 'Document not found' })
        }

        // Clean up local file if stored locally
        if (document.fileUrl.startsWith('http://localhost:5000/uploads/')) {
            const fileName = document.fileUrl.split('/uploads/')[1]
            const filePath = path.join(__dirname, '../../uploads', fileName)
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath)
            }
        }

        await document.deleteOne()
        res.json({ success: true, message: 'Document removed successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting document' })
    }
}

module.exports = {
    getDocuments,
    uploadDocument,
    deleteDocument
}
