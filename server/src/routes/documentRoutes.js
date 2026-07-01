const express = require('express')
const router = express.Router()
const { getDocuments, uploadDocument, deleteDocument } = require('../controllers/documentController')
const { protect } = require('../middleware/authMiddleware')
const { upload } = require('../middleware/upload')

router.route('/')
    .get(protect, getDocuments)
    .post(protect, upload.single('file'), uploadDocument)

router.route('/:id')
    .delete(protect, deleteDocument)

module.exports = router
