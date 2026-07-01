const mongoose = require('mongoose')

const familyMemberSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: [true, 'Please enter family member name'],
        trim: true,
    },
    relationship: {
        type: String,
        required: [true, 'Please enter relationship (e.g., Spouse, Child, Parent)'],
        trim: true,
    },
    bloodGroup: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
        default: 'Unknown',
    },
    allergies: {
        type: String,
        default: '',
    },
    conditions: {
        type: String,
        default: '',
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('FamilyMember', familyMemberSchema)
