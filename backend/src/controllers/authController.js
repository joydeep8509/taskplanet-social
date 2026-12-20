import mongoose from 'mongoose';
import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';

/**
 * Helper to derive a clean unique username when user does not explicitly specify one.
 */
async function generateUniqueUsername(name, email) {
  const baseSource = (name || email.split('@')[0] || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 14) || 'user';

  let candidate = baseSource;
  let attempts = 0;

  while (await User.exists({ username: candidate })) {
    attempts += 1;
    const suffix = Math.floor(100 + Math.random() * 900);
    candidate = `${baseSource}${suffix}`;
    if (attempts > 10) {
      candidate = `${baseSource}${Date.now().toString().slice(-4)}`;
      break;
    }
  }
  return candidate;
}

/**
 * POST /api/auth/signup
 * Creates a new user account in the `users` collection and returns JWT + profile.
 */
export async function signup(req, res, next) {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    let finalUsername = username?.trim().toLowerCase();
    if (finalUsername) {
      const existingUsername = await User.findOne({ username: finalUsername });
      if (existingUsername) {
        return res.status(409).json({ message: 'That username is already taken.' });
      }
    } else {
      finalUsername = await generateUniqueUsername(name, normalizedEmail);
    }

    const user = await User.create({
      name: name.trim(),
      username: finalUsername,
      email: normalizedEmail,
      password,
      points: 50,
    });

    const token = signToken(user._id);

    res.status(201).json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticates an existing user with email and password.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);

    res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile and live daily reward progress.
 */
export async function getMe(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

/**
 * GET /api/auth/suggested
 * Returns suggested users for the TaskPlanet "Suggested for you" strip.
 */
export async function getSuggestedUsers(req, res, next) {
  try {
    const excludeIds = [];
    if (req.user) {
      excludeIds.push(req.user._id, ...req.user.following);
    }

    const users = await User.find({ _id: { $nin: excludeIds } })
      .sort({ points: -1, createdAt: -1 })
      .limit(8)
      .select('name username avatar tier level points followersCount');

    res.json({
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        username: u.username,
        avatar: u.avatar,
        tier: u.tier,
        level: u.level,
        points: u.points,
        followersCount: u.followersCount,
      })),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/follow/:userId
 * Toggles follow/unfollow for a target user.
 */
export async function toggleFollow(req, res, next) {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }
    if (req.user._id.toString() === userId) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const targetUser = await User.findById(userId).select('_id followersCount');
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const alreadyFollowing = req.user.following.some((id) => id.toString() === userId);

    const [updatedMe, updatedTarget] = await Promise.all([
      User.findByIdAndUpdate(
        req.user._id,
        alreadyFollowing
          ? { $pull: { following: targetUser._id } }
          : { $addToSet: { following: targetUser._id } },
        { new: true }
      ),
      User.findByIdAndUpdate(
        targetUser._id,
        { $inc: { followersCount: alreadyFollowing ? -1 : 1 } },
        { new: true, select: 'followersCount' }
      ),
    ]);

    const followersCount = Math.max(0, updatedTarget?.followersCount ?? 0);

    res.json({
      following: !alreadyFollowing,
      followersCount,
      user: updatedMe.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}
