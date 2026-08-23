import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import axios from 'axios';
import { useAuth } from './Auth';
import api from './Axios';
import Spinner from './components/Spinner';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import RelatedItems from "./components/relatedProducts";
import toast from 'react-hot-toast';

async function fetchProduct(id) {
    try {
        const res = await api.get(`/product`, {
            params: { id },
        });
        return res.data.product;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function fetchReviews(productId) {
    try {
        const res = await api.get(`/reviews/${productId}`);
        return res.data.reviews;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function submitReviewApi({ productId, rating, comment }) {
    try {
        const res = await api.post('/reviews', { productId, rating, comment }, { withCredentials: true });
        return res?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

async function addToCartApi(items) {
    try {
        const res = await api.post('/addToCart', items, { withCredentials: true });
        return res?.data?.msg;
    } catch (err) {
        const msg = err?.response?.data?.msg || err?.response?.data?.message;
        if (msg) throw new Error(msg);
        throw err;
    }
}

function StarRating({ rating, onRate, size = 'text-[18px]', interactive = false }) {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
        const filled = i <= rating;
        stars.push(
            <button
                key={i}
                type="button"
                onClick={() => interactive && onRate && onRate(i)}
                className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
                disabled={!interactive}
            >
                <span
                    className={`material-symbols-outlined ${size} ${filled ? "[font-variation-settings:'FILL'_1] text-primary" : 'text-outline-variant'}`}
                >
                    star
                </span>
            </button>
        );
    }
    return <div className="flex">{stars}</div>;
}

export default function ProductDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user } = useAuth();
    const { userId } = user || {};
    const [quantity, setQuantity] = useState(1);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewComment, setReviewComment] = useState('');
    const [showReviewForm, setShowReviewForm] = useState(false);
    const queryClient = useQueryClient();

    // --- Queries (always executed, same order) ---
    const { data: product, isLoading, isError, error } = useQuery({
        queryKey: ["product", id],
        queryFn: () => fetchProduct(id),
        enabled: Boolean(id)
    });

    const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
        queryKey: ["reviews", id],
        queryFn: () => fetchReviews(id),
        enabled: Boolean(id)
    });

    // --- Mutations (always executed, same order) ---
    const { mutate: addCart, isPending: addCartPending } = useMutation({
        mutationFn: (items) => addToCartApi(items),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["cart", userId] });
            toast.success(data);
        },
        onError: () => {
            toast.error("Failed to add item. Please try again.");
        }
    });

    const { mutate: addCartNow, isPending: buyNowPending } = useMutation({
        mutationFn: async (items) => {
            await addToCartApi(items);
            navigate("/cart");
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["cart", userId] });
        },
        onError: () => {
            toast.error("Failed to add item. Please try again.");
        }
    });

    const { mutate: submitReviewMutation, isPending: reviewSubmitting } = useMutation({
        mutationFn: (reviewData) => submitReviewApi(reviewData),
        onSuccess: (msg) => {
            toast.success(msg);
            setReviewRating(0);
            setReviewComment('');
            setShowReviewForm(false);
            queryClient.invalidateQueries({ queryKey: ["reviews", id] });
        },
        onError: (err) => {
            toast.error(err.message || "Failed to submit review");
        }
    });

    // --- Early returns AFTER all hooks ---
    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 justify-center items-center min-h-[408px]">
                <Spinner />
            </div>
        );
    }

    if (isError) {
        if (axios.isAxiosError(error)) {
            return (
                <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mt-8 text-center">
                    Error: {error.response?.data?.msg}
                </h1>
            );
        }
    }

    // --- Event handlers ---
    function handleReviewSubmit(e) {
        e.preventDefault();
        if (!reviewRating) {
            toast.error("Please select a rating");
            return;
        }
        if (!reviewComment.trim()) {
            toast.error("Please write a comment");
            return;
        }
        submitReviewMutation({
            productId: parseInt(id),
            rating: reviewRating,
            comment: reviewComment.trim()
        });
    }

    const avgRating = reviews.length > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
        : 0;

    return (
        <div className="bg-surface text-on-surface font-body-md selection:bg-primary-container selection:text-on-primary-container">
            <Navbar />
            <main className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-12">
                <nav className="flex items-center gap-2 mb-8 text-secondary font-label-sm text-label-sm">
                    <a href="#" className="hover:text-primary capitalize">{product.category}</a>
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                    <span className="text-on-surface font-bold">{product.name}</span>
                </nav>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
                    <div className="lg:col-span-7 grid grid-cols-6 gap-4 h-fit">
                        <div className="col-span-6 md:col-span-5 aspect-[4/5] bg-surface-container rounded-xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.05)] hover:-translate-y-1 transition-transform duration-300">
                            <img className="w-full h-full object-cover" alt={product.name} src={product.image ? `http://localhost:3000/uploads/${product.image.filename}` : "https://placehold.co/600x750/e2e8f0/64748b?text=No+Image"} />
                        </div>
                        <div className="col-span-6 md:col-span-1 flex md:flex-col gap-4">
                            <div className="flex-1 aspect-square bg-blue-100/90 rounded-lg overflow-hidden shadow-sm">
                            </div>
                            <div className="flex-1 aspect-square bg-blue-100/90 rounded-lg overflow-hidden shadow-sm">
                            </div>
                            <div className="flex-1 aspect-square bg-blue-100/90 rounded-lg overflow-hidden shadow-sm">
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-5 space-y-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className="bg-primary-fixed text-on-primary-fixed px-3 py-1 rounded-full font-label-sm text-label-sm">New Arrival</span>
                                <div className="flex items-center gap-1">
                                    <StarRating rating={Math.round(avgRating)} size="text-[18px]" />
                                    <span className="ml-1 text-secondary font-label-sm">({reviews.length} Review{reviews.length !== 1 ? 's' : ''})</span>
                                </div>
                            </div>
                            <h1 className="font-display-lg text-display-lg text-on-surface leading-tight">{product.name}</h1>
                            <p className="text-3xl font-bold text-primary">${product.price}</p>
                            <p className="text-secondary font-body-lg text-body-lg">{product.description}</p>
                        </div>
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <p className="font-label-sm text-label-sm text-on-surface">Finish: <span className="text-secondary">Natural Oak</span></p>
                                <div className="flex gap-3">
                                    <button className="w-8 h-8 rounded-full bg-[#E5D3B3] ring-2 ring-primary ring-offset-2"></button>
                                    <button className="w-8 h-8 rounded-full bg-[#4A3728] ring-1 ring-outline-variant ring-offset-1"></button>
                                    <button className="w-8 h-8 rounded-full bg-[#1A1A1A] ring-1 ring-outline-variant ring-offset-1"></button>
                                </div>
                            </div>
                            <div className="flex items-end gap-4">
                                <div className="space-y-3">
                                    <p className="font-label-sm text-label-sm text-on-surface">Quantity</p>
                                    <div className="flex items-center bg-surface-container rounded-lg border border-outline-variant">
                                        <button className="p-3 hover:text-primary transition-colors" onClick={() => setQuantity(q => Math.max(1, q - 1))}>
                                            <span className="material-symbols-outlined">remove</span>
                                        </button>
                                        <input className="w-12 bg-transparent border-none text-center focus:ring-0 font-bold" min="1" type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} />
                                        <button className="p-3 hover:text-primary transition-colors" onClick={() => setQuantity(q => q + 1)}>
                                            <span className="material-symbols-outlined">add</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                            <button
                                onClick={() => addCart({ productId: product.id, userId, quantity })}
                                disabled={addCartPending}
                                className="bg-primary-container text-on-primary-container py-4 rounded-lg font-bold hover:brightness-95 transition-all flex items-center justify-center gap-2 shadow-md"
                            >
                                <span className="material-symbols-outlined">shopping_bag</span>
                                {addCartPending ? 'Adding...' : 'Add to Cart'}
                            </button>
                            <button
                                onClick={() => addCartNow({ productId: product.id, userId, quantity })}
                                disabled={buyNowPending}
                                className="bg-on-background text-white py-4 rounded-lg font-bold hover:bg-opacity-90 transition-all shadow-md"
                            >
                                {buyNowPending ? 'Buying...' : 'Buy It Now'}
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 py-8 border-y border-surface-container-highest">
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary">local_shipping</span>
                                <span className="font-label-sm text-label-sm">Free White Glove Delivery</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary">verified</span>
                                <span className="font-label-sm text-label-sm">10-Year Warranty</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary">eco</span>
                                <span className="font-label-sm text-label-sm">Sustainable Materials</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary">published_with_changes</span>
                                <span className="font-label-sm text-label-sm">30-Day Free Returns</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <section className="mt-24 pt-12 border-t border-surface-container-highest">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <h2 className="font-display-lg text-[32px] text-on-surface">Customer Reviews</h2>
                            <p className="text-secondary font-body-lg text-body-lg mt-2">
                                {reviews.length > 0
                                    ? `${avgRating} out of 5 stars (${reviews.length} review${reviews.length !== 1 ? 's' : ''})`
                                    : 'No reviews yet. Be the first to review!'}
                            </p>
                        </div>
                        {userId && (
                            <button
                                onClick={() => setShowReviewForm(v => !v)}
                                className="bg-primary-container text-on-primary-container py-3 px-6 rounded-lg font-bold hover:brightness-95 transition-all flex items-center justify-center gap-2 shadow-md"
                            >
                                <span className="material-symbols-outlined">rate_review</span>
                                {showReviewForm ? 'Cancel' : 'Write a Review'}
                            </button>
                        )}
                    </div>

                    {showReviewForm && (
                        <form onSubmit={handleReviewSubmit} className="bg-surface-container p-8 rounded-xl mb-12 shadow-sm">
                            <h3 className="font-display-sm text-display-sm text-on-surface mb-6">Share Your Feedback</h3>
                            <div className="space-y-6">
                                <div>
                                    <p className="font-label-sm text-label-sm text-on-surface mb-3">Rating</p>
                                    <StarRating rating={reviewRating} onRate={setReviewRating} size="text-[32px]" interactive={true} />
                                </div>
                                <div>
                                    <p className="font-label-sm text-label-sm text-on-surface mb-3">Comment</p>
                                    <textarea
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder="Tell others about your experience with this product..."
                                        className="w-full bg-surface text-on-surface border border-outline-variant rounded-lg p-4 font-body-md text-body-md focus:ring-2 focus:ring-primary focus:border-transparent resize-none min-h-[120px]"
                                        maxLength={1000}
                                    />
                                    <p className="text-right text-label-sm text-secondary mt-1">{reviewComment.length}/1000</p>
                                </div>
                                <button
                                    type="submit"
                                    disabled={reviewSubmitting}
                                    className="bg-primary text-on-primary px-8 py-4 rounded-lg font-bold hover:brightness-95 transition-all disabled:opacity-50 shadow-md"
                                >
                                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                                </button>
                            </div>
                        </form>
                    )}

                    {reviewsLoading ? (
                        <div className="flex justify-center py-12">
                            <Spinner />
                        </div>
                    ) : reviews.length > 0 ? (
                        <div className="space-y-6">
                            {reviews.map((review, index) => (
                                <div key={review._id || index} className="bg-surface-container p-6 rounded-xl shadow-sm">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center font-bold">
                                                {review.userName ? review.userName.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-on-surface">{review.userName || 'Anonymous'}</p>
                                                <p className="text-label-sm text-secondary">
                                                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric', month: 'long', day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <StarRating rating={review.rating} size="text-[16px]" />
                                    </div>
                                    <p className="text-body-md text-on-surface leading-relaxed">{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </section>

                <section className="mt-24 pt-12 border-t border-surface-container-highest">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="font-display-lg text-[32px] text-on-surface">Complete the Look</h2>
                        </div>
                        <button onClick={() => navigate("/search")} className="hidden sm:flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all">
                            View Entire Collection
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </button>
                    </div>
                    <RelatedItems category={product.category} />
                </section>
            </main>
            <Footer />
        </div>
    );
}

