import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { StarIcon } from 'lucide-react';
import toast from 'react-hot-toast';

interface ReviewFormProps {
  contentId: number;
  contentType: 'movie' | 'tv';
  onSubmit: (review: ReviewData) => void;
}

export interface ReviewData {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  contentId: number;
  contentType: 'movie' | 'tv';
  rating: number;
  comment: string;
  createdAt: number;
}

const ReviewForm = ({ contentId, contentType, onSubmit }: ReviewFormProps) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('You must be logged in to leave a review');
      return;
    }
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    
    if (!comment.trim()) {
      toast.error('Please write a comment');
      return;
    }
    
    setIsSubmitting(true);
    
    // Create review object
    const reviewData: ReviewData = {
      id: `${Date.now()}-${user.id}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      contentId,
      contentType,
      rating,
      comment: comment.trim(),
      createdAt: Date.now()
    };
    
    // Simulate async operation
    setTimeout(() => {
      onSubmit(reviewData);
      setRating(0);
      setComment('');
      setIsSubmitting(false);
      toast.success('Review submitted successfully!');
    }, 500);
  };
  
  if (!user) {
    return (
      <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6 mb-6">
        <p className="text-center text-gray-400">
          Please <a href="/login" className="text-netflix-red hover:underline">sign in</a> to leave a review.
        </p>
      </div>
    );
  }
  
  return (
    <div className="bg-netflix-black/40 border border-gray-800 rounded-lg p-6 mb-6">
      <h3 className="text-xl font-semibold mb-4">Write a Review</h3>
      <form onSubmit={handleSubmit}>
        {/* Rating Stars */}
        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-2">Your Rating</label>
          <div className="flex items-center">
            {[...Array(10)].map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i + 1)}
                onMouseEnter={() => setHoverRating(i + 1)}
                onMouseLeave={() => setHoverRating(0)}
                className="focus:outline-none mr-1"
              >
                <StarIcon
                  size={24}
                  className={`transition-colors ${
                    (hoverRating || rating) > i
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-500'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-gray-300">
              {rating > 0 ? `${rating}/10` : 'Select Rating'}
            </span>
          </div>
        </div>
        
        {/* Comment */}
        <div className="mb-4">
          <label htmlFor="comment" className="block text-sm text-gray-400 mb-2">
            Your Review
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts on this title..."
            className="w-full p-3 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red transition-colors"
            rows={4}
            required
          />
        </div>
        
        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || rating === 0 || !comment.trim()}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
};

export default ReviewForm;