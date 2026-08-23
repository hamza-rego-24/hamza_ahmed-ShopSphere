import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    productId: {
        type: Number,
        required: true,
        index: true,
    },
    userId: {
        type: Number,
        required: true,
    },
    userName: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Review = mongoose.model('Review', reviewSchema);

export default Review;

