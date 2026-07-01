const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Please enter a document title'],
        trim: true
    },
    category: {
        type: String,
        enum: ['medical', 'bill', 'ticket', 'certificate', 'other'],
        required: [true, 'Please select a category']
    },
    fileUrl: {
        type: String,
        required: [true, 'File URL is required']
    },
    fileType: {
        type: String,
        default: ''
    },
    fileSize: {
        type: Number,
        default: 0
    },
    fileName: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Document', documentSchema)
