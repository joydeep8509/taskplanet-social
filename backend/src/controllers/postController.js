import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { bufferToDataUri } from '../middleware/upload.js';
import { escapeRegex, isValidImageSource, parsePagination } from '../utils/validators.js';

function ensureTodayRewards(user) {
  const todayKey = new Date().toISOString().slice(0, 10);
  if (!user.dailyRewards || user.dailyRewards.dateKey !== todayKey) {
    user.dailyRewards = {
      dateKey: todayKey,
      firstPostClaimed: false,
      completedPostIds: [],
    };
  }
  return todayKey;
}

async function checkAndAwardEngagementBonus(user, post) {
  ensureTodayRewards(user);

  const postIdStr = post._id.toString();
  const alreadyAwarded = user.dailyRewards.completedPostIds.some(
    (id) => id.toString() === postIdStr
  );

  if (alreadyAwarded || user.dailyRewards.completedPostIds.length >= 15) {
    return 0;
  }

  const userIdStr = user._id.toString();
  const hasLiked = post.likes.some((l) => l.userId.toString() === userIdStr);
  const hasCommented = post.comments.some((c) => c.userId.toString() === userIdStr);

  if (hasLiked && hasCommented) {
    user.dailyRewards.completedPostIds.push(post._id);
    user.points += 5;
    user.syncTier();
    await user.save();
    return 5;
  }

  return 0;
}

function serializePost(post, currentUser) {
  const currentUserId = currentUser?._id?.toString() || null;
  const isLiked = currentUserId
    ? post.likes.some((like) => like.userId.toString() === currentUserId)
    : false;
  const hasCommented = currentUserId
    ? post.comments.some((comment) => comment.userId.toString() === currentUserId)
    : false;

  return {
    id: post._id.toString(),
    authorId: post.author.toString(),
    authorName: post.authorName,
    authorUsername: post.authorUsername,
    authorAvatar: post.authorAvatar,
    authorTier: post.authorTier,
    authorLevel: post.authorLevel,
    text: post.text,
    image: post.image,
    category: post.category,
    isBoosted: post.isBoosted,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    sharesCount: post.sharesCount,
    isLiked,
    hasCommented,
    rewardEarned: isLiked && hasCommented,
    likedBy: post.likes.map((l) => ({
      userId: l.userId.toString(),
      username: l.username,
      createdAt: l.createdAt,
    })),
    comments: post.comments.map((c) => ({
      id: c._id.toString(),
      userId: c.userId.toString(),
      username: c.username,
      authorName: c.authorName,
      authorAvatar: c.authorAvatar,
      text: c.text,
      createdAt: c.createdAt,
      editedAt: c.editedAt || null,
    })),
    createdAt: post.createdAt,
  };
}

const SORT_MAP = {
  all: { createdAt: -1 },
  promotions: { createdAt: -1 },
  for_you: { isBoosted: -1, createdAt: -1 },
  most_liked: { likesCount: -1, createdAt: -1 },
  most_commented: { commentsCount: -1, createdAt: -1 },
  most_shared: { sharesCount: -1, createdAt: -1 },
};

/**
 * GET /api/posts
 * Indexed, lean paginated feed with filter tabs & safe regex search.
 */
export async function getPosts(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = (req.query.filter || 'all').toLowerCase();
    const search = (req.query.search || '').trim();

    const query = {};
    if (filter === 'promotions') {
      query.category = 'promotions';
    } else if (filter === 'for_you' && req.user?.following?.length > 0) {
      query.author = { $in: [...req.user.following, req.user._id] };
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { text: regex },
        { authorName: regex },
        { authorUsername: regex },
      ];
    }

    const sort = SORT_MAP[filter] || SORT_MAP.all;

    const [posts, total] = await Promise.all([
      Post.find(query).sort(sort).skip(skip).limit(limit).lean(),
      Post.countDocuments(query),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      posts: posts.map((post) => serializePost(post, req.user)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts
 * Creates a post with text, an image (uploaded file or URL), or both.
 */
export async function createPost(req, res, next) {
  try {
    const text = (req.body.text || '').trim();
    const imageUrlInput = (req.body.imageUrl || '').trim();
    const category = req.body.category === 'promotions' ? 'promotions' : 'all';
    const isBoosted = req.body.isBoosted === 'true' || req.body.isBoosted === true;

    let image = '';
    if (req.file) {
      image = bufferToDataUri(req.file);
    } else if (imageUrlInput) {
      if (!isValidImageSource(imageUrlInput)) {
        return res.status(400).json({ message: 'Please provide a valid image URL.' });
      }
      image = imageUrlInput;
    }

    if (!text && !image) {
      return res.status(400).json({ message: 'Please add text, an image, or both to publish a post.' });
    }

    const post = await Post.create({
      author: req.user._id,
      authorName: req.user.name,
      authorUsername: req.user.username,
      authorAvatar: req.user.avatar,
      authorTier: req.user.tier,
      authorLevel: req.user.level,
      text,
      image,
      category,
      isBoosted,
    });

    ensureTodayRewards(req.user);
    let pointsAwarded = 0;
    if (!req.user.dailyRewards.firstPostClaimed) {
      req.user.dailyRewards.firstPostClaimed = true;
      req.user.points += 100;
      req.user.syncTier();
      await req.user.save();
      pointsAwarded = 100;
    }

    res.status(201).json({
      post: serializePost(post.toObject(), req.user),
      pointsAwarded,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:id/like
 * Toggles like and persists the liker's username.
 */
export async function toggleLike(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    const userIdStr = req.user._id.toString();
    const existingIndex = post.likes.findIndex((l) => l.userId.toString() === userIdStr);

    let liked = false;
    if (existingIndex > -1) {
      post.likes.splice(existingIndex, 1);
    } else {
      post.likes.push({
        userId: req.user._id,
        username: req.user.username,
      });
      liked = true;
    }

    post.likesCount = post.likes.length;
    await post.save();

    const pointsAwarded = liked ? await checkAndAwardEngagementBonus(req.user, post) : 0;

    res.json({
      liked,
      likesCount: post.likesCount,
      likedBy: post.likes.map((l) => ({
        userId: l.userId.toString(),
        username: l.username,
        createdAt: l.createdAt,
      })),
      pointsAwarded,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:id/comment
 * Adds a comment and persists the commenter's username.
 */
export async function addComment(req, res, next) {
  try {
    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    post.comments.push({
      userId: req.user._id,
      username: req.user.username,
      authorName: req.user.name,
      authorAvatar: req.user.avatar,
      text,
    });
    post.commentsCount = post.comments.length;
    await post.save();

    const newComment = post.comments[post.comments.length - 1];
    const pointsAwarded = await checkAndAwardEngagementBonus(req.user, post);

    res.status(201).json({
      comment: {
        id: newComment._id.toString(),
        userId: newComment.userId.toString(),
        username: newComment.username,
        authorName: newComment.authorName,
        authorAvatar: newComment.authorAvatar,
        text: newComment.text,
        createdAt: newComment.createdAt,
      },
      commentsCount: post.commentsCount,
      pointsAwarded,
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/posts/:id/share
 * Atomically increments the share count.
 */
export async function sharePost(req, res, next) {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { sharesCount: 1 } },
      { new: true, projection: { sharesCount: 1 } }
    ).lean();

    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    res.json({ sharesCount: post.sharesCount });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/posts/:id
 */
export async function deletePost(req, res, next) {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own posts.' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully.', id: req.params.id });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/posts/:id/comment/:commentId
 * Allows the comment author to edit their own comment atomically.
 */
export async function editComment(req, res, next) {
  try {
    const { id, commentId } = req.params;
    const text = (req.body.text || '').trim();

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: 'Invalid post or comment ID.' });
    }
    if (!text) {
      return res.status(400).json({ message: 'Comment cannot be empty.' });
    }
    if (text.length > 500) {
      return res.status(400).json({ message: 'Comment cannot exceed 500 characters.' });
    }

    const post = await Post.findOne({ _id: id, 'comments._id': commentId }).select('comments');
    if (!post) {
      return res.status(404).json({ message: 'Post or comment not found.' });
    }

    const existing = post.comments.id(commentId);
    if (existing.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own comments.' });
    }

    const editedAt = new Date();
    await Post.updateOne(
      { _id: id, 'comments._id': commentId },
      { $set: { 'comments.$.text': text, 'comments.$.editedAt': editedAt } }
    );

    res.json({
      comment: {
        id: existing._id.toString(),
        userId: existing.userId.toString(),
        username: existing.username,
        authorName: existing.authorName,
        authorAvatar: existing.authorAvatar,
        text,
        createdAt: existing.createdAt,
        editedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/posts/:id/comment/:commentId
 * Allows the comment author (or post author) to delete a comment atomically.
 */
export async function deleteComment(req, res, next) {
  try {
    const { id, commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: 'Invalid post or comment ID.' });
    }

    const post = await Post.findOne({ _id: id, 'comments._id': commentId }).select('author comments');
    if (!post) {
      return res.status(404).json({ message: 'Post or comment not found.' });
    }

    const existing = post.comments.id(commentId);
    const currentUserId = req.user._id.toString();
    const isCommentOwner = existing.userId.toString() === currentUserId;
    const isPostOwner = post.author.toString() === currentUserId;

    if (!isCommentOwner && !isPostOwner) {
      return res.status(403).json({ message: 'You can only delete your own comments.' });
    }

    const updated = await Post.findByIdAndUpdate(
      id,
      { $pull: { comments: { _id: commentId } } },
      { new: true, select: 'comments' }
    );

    const commentsCount = updated ? updated.comments.length : 0;
    await Post.updateOne({ _id: id }, { $set: { commentsCount } });

    res.json({
      commentId,
      commentsCount,
    });
  } catch (err) {
    next(err);
  }
}
