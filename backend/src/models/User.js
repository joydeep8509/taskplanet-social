import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * Collection 1: users
 * Stores user credentials, TaskPlanet-style profile badges, points,
 * follow relationships, and daily social reward progress.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-z0-9._]+$/, 'Username can only contain letters, numbers, dots, and underscores'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    points: {
      type: Number,
      default: 50,
      min: 0,
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    tier: {
      type: String,
      enum: ['Bronze', 'Gold', 'Platinum', 'Diamond'],
      default: 'Bronze',
    },
    level: {
      type: Number,
      default: 1,
      min: 1,
    },
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    followersCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Tracks daily TaskPlanet social reward progress
    dailyRewards: {
      dateKey: {
        type: String,
        default: '',
      },
      firstPostClaimed: {
        type: Boolean,
        default: false,
      },
      completedPostIds: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Post',
        },
      ],
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

// Hash password before saving when modified
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare candidate password with stored hash
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Keep tier synced with points
userSchema.methods.syncTier = function syncTier() {
  if (this.points >= 500) {
    this.tier = 'Diamond';
    this.level = 5;
  } else if (this.points >= 300) {
    this.tier = 'Platinum';
    this.level = 4;
  } else if (this.points >= 150) {
    this.tier = 'Gold';
    this.level = 3;
  } else {
    this.tier = 'Bronze';
    this.level = 1;
  }
};

// Return sanitized public/session user object
userSchema.methods.toSafeObject = function toSafeObject() {
  const todayKey = new Date().toISOString().slice(0, 10);
  const isToday = this.dailyRewards?.dateKey === todayKey;
  const completedInteractions = isToday ? this.dailyRewards.completedPostIds.length : 0;
  const firstPostClaimed = isToday ? Boolean(this.dailyRewards.firstPostClaimed) : false;

  return {
    id: this._id,
    name: this.name,
    username: this.username,
    email: this.email,
    avatar: this.avatar,
    points: this.points,
    walletBalance: this.walletBalance,
    tier: this.tier,
    level: this.level,
    following: this.following.map((id) => id.toString()),
    followersCount: this.followersCount,
    dailyProgress: {
      firstPostClaimed,
      completedInteractions,
      maxInteractions: 15,
      completedPostIds: isToday ? this.dailyRewards.completedPostIds.map((id) => id.toString()) : [],
      pointsLeftToday: (firstPostClaimed ? 0 : 100) + Math.max(0, 15 - completedInteractions) * 5,
    },
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
