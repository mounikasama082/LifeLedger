const mongoose = require('mongoose')

const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    type: {
        type: String,
        enum: ['income', 'expense', 'savings', 'investment'],
        required: [true, 'Please select transaction type'],
    },
    category: {
        type: String,
        required: [true, 'Please enter or select a category'],
        trim: true,
    },
    amount: {
        type: Number,
        required: [true, 'Please enter transaction amount'],
        min: [0, 'Amount cannot be negative'],
    },
    description: {
        type: String,
        default: '',
        trim: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('Transaction', transactionSchema)
