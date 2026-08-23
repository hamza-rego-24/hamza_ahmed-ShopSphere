import Review from '../models/Review.js';

export async function addReview(req, res) {
    try {
        const { productId, rating, comment } = req.body;
        const userId = req.session?.userId;
        const userName = req.session?.name;

        if (!userId) {
            return res.status(401).json({ msg: 'You must be logged in to leave a review' });
        }

        if (!productId || !rating || !comment) {
            return res.status(400).json({ msg: 'productId, rating, and comment are required' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ msg: 'Rating must be between 1 and 5' });
        }

        if (comment.trim().length > 1000) {
            return res.status(400).json({ msg: 'Comment must not exceed 1000 characters' });
        }

        // Check if user already reviewed this product
        const existingReview = await Review.findOne({ productId, userId });
        if (existingReview) {
            // Update existing review instead
            existingReview.rating = rating;
            existingReview.comment = comment.trim();
            existingReview.createdAt = new Date();
            await existingReview.save();

            return res.status(200).json({ msg: 'Review updated successfully', review: existingReview });
        }

        const review = new Review({
            productId,
            userId,
            userName,
            rating,
            comment: comment.trim(),
        });

        await review.save();

        return res.status(201).json({ msg: 'Review added successfully', review });
    } catch (error) {
        console.error('[addReview] error:', error);
        return res.status(500).json({ msg: 'Internal server error', error: String(error) });
    }
}

export async function getReviews(req, res) {
    try {
        const { productId } = req.params;

        if (!productId) {
            return res.status(400).json({ msg: 'productId is required' });
        }

        const productIdNum = parseInt(productId, 10);
        if (isNaN(productIdNum)) {
            return res.status(400).json({ msg: 'Invalid productId' });
        }

        const reviews = await Review.find({ productId: productIdNum })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({ reviews });
    } catch (error) {
        console.error('[getReviews] error:', error);
        return res.status(500).json({ msg: 'Internal server error', error: String(error) });
    }
}

