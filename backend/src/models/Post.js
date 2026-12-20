import mongoose from 'mongoose';

/**
 * Embedded subdocuments keep the database strictly to TWO MongoDB collections
 * (`users` and `posts`) while saving usernames of everyone who liked or commented.
 */
const likeSubSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const commentSubSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorAvatar: {
      type: String,
      default: '',
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    editedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorUsername: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    authorAvatar: {
      type: String,
      default: '',
    },
    authorTier: {
      type: String,
      enum: ['Bronze', 'Gold', 'Platinum', 'Diamond'],
      default: 'Bronze',
    },
    authorLevel: {
      type: Number,
      default: 1,
    },
    text: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Post text cannot exceed 2000 characters'],
    },
    image: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      enum: ['all', 'promotions'],
      default: 'all',
    },
    isBoosted: {
      type: Boolean,
      default: false,
    },
    likes: {
      type: [likeSubSchema],
      default: [],
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    comments: {
      type: [commentSubSchema],
      default: [],
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    sharesCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'posts',
  }
);

// Optimized compound indexes covering every feed tab & sort order
postSchema.index({ createdAt: -1 });
postSchema.index({ category: 1, createdAt: -1 });
postSchema.index({ likesCount: -1, createdAt: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1 });
postSchema.index({ sharesCount: -1, createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

// Validate that at least text OR image is provided (both are not mandatory)
postSchema.pre('validate', function ensureTextOrImage(next) {
  const hasText = Boolean(this.text && this.text.trim().length > 0);
  const hasImage = Boolean(this.image && this.image.trim().length > 0);
  if (!hasText && !hasImage) {
    this.invalidate('text', 'A post must contain either text, an image, or both.');
  }
  next();
});

const Post = mongoose.model('Post', postSchema);
export default Post;
