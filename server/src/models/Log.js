import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
    method: {
        type: String,
        required: true,
    },
    url: {
        type: String,
        required: true,
    },
    userId: {
        type: Number,
        default: null,
    },
    userName: {
        type: String,
        default: null,
    },
    isAdmin: {
        type: Boolean,
        default: null,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const Log = mongoose.model('Log', logSchema);

export default Log;

