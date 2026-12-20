import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Post from '../models/Post.js';

/**
 * Seeds sample users and TaskPlanet-style social posts so the public feed
 * looks lively immediately after setup.
 * Run with: pnpm --dir backend seed
 */
const DEMO_USERS = [
  {
    name: 'Mohd Arshad',
    username: 'arshdmalik',
    email: 'arshad@example.com',
    password: 'password123',
    points: 540,
    tier: 'Diamond',
    level: 5,
    followersCount: 128,
  },
  {
    name: 'Dipika Jana',
    username: 'roy4ijyh',
    email: 'dipika@example.com',
    password: 'password123',
    points: 210,
    tier: 'Gold',
    level: 3,
    followersCount: 64,
  },
  {
    name: 'Geetha Yadav',
    username: 'yenigamaa7',
    email: 'geetha@example.com',
    password: 'password123',
    points: 340,
    tier: 'Platinum',
    level: 4,
    followersCount: 92,
  },
  {
    name: 'Sahinur Rahaman',
    username: 'sahinubtj7',
    email: 'sahinur@example.com',
    password: 'password123',
    points: 95,
    tier: 'Bronze',
    level: 1,
    followersCount: 23,
  },
  {
    name: 'Nagendra Singh',
    username: 'nagendm4ini',
    email: 'nagendra@example.com',
    password: 'password123',
    points: 165,
    tier: 'Gold',
    level: 3,
    followersCount: 41,
  },
];

async function seed() {
  await connectDB();

  console.log('Clearing existing demo collections...');
  await Promise.all([User.deleteMany({}), Post.deleteMany({})]);

  const createdUsers = [];
  for (const userData of DEMO_USERS) {
    const user = await User.create(userData);
    createdUsers.push(user);
  }

  const [arshad, dipika, geetha, sahinur, nagendra] = createdUsers;

  const samplePosts = [
    {
      author: arshad._id,
      authorName: arshad.name,
      authorUsername: arshad.username,
      authorTier: arshad.tier,
      authorLevel: arshad.level,
      isBoosted: true,
      category: 'all',
      text: 'Good Morning everyone!\nToday\'s motivation: "Success comes to those who start today and stay consistent."\nKeep building and supporting the community!',
      image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      likes: [
        { userId: dipika._id, username: dipika.username },
        { userId: geetha._id, username: geetha.username },
        { userId: sahinur._id, username: sahinur.username },
      ],
      likesCount: 3,
      comments: [
        {
          userId: dipika._id,
          username: dipika.username,
          authorName: dipika.name,
          text: 'Very inspiring! Good morning!',
        },
        {
          userId: geetha._id,
          username: geetha.username,
          authorName: geetha.name,
          text: 'Great energy to kick off the week!',
        },
      ],
      commentsCount: 2,
      sharesCount: 1,
    },
    {
      author: dipika._id,
      authorName: dipika.name,
      authorUsername: dipika.username,
      authorTier: dipika.tier,
      authorLevel: dipika.level,
      category: 'all',
      text: 'Just completed my daily tasks and hit Gold tier today! How is everyone doing?',
      image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',
      likes: [{ userId: arshad._id, username: arshad.username }],
      likesCount: 1,
      comments: [
        {
          userId: nagendra._id,
          username: nagendra.username,
          authorName: nagendra.name,
          text: 'Congrats on reaching Gold tier!',
        },
      ],
      commentsCount: 1,
      sharesCount: 0,
    },
    {
      author: geetha._id,
      authorName: geetha.name,
      authorUsername: geetha.username,
      authorTier: geetha.tier,
      authorLevel: geetha.level,
      isBoosted: true,
      category: 'promotions',
      text: 'Sharing my favorite productivity setup for remote work and daily learning. Drop your favorite tools in the comments!',
      likes: [
        { userId: arshad._id, username: arshad.username },
        { userId: nagendra._id, username: nagendra.username },
      ],
      likesCount: 2,
      comments: [],
      commentsCount: 0,
      sharesCount: 2,
    },
    {
      author: nagendra._id,
      authorName: nagendra.name,
      authorUsername: nagendra.username,
      authorTier: nagendra.tier,
      authorLevel: nagendra.level,
      category: 'all',
      text: 'Start quietly, stay consistent, and let the results speak for themselves.',
      likes: [{ userId: sahinur._id, username: sahinur.username }],
      likesCount: 1,
      comments: [
        {
          userId: arshad._id,
          username: arshad.username,
          authorName: arshad.name,
          text: '100% agree with this mindset.',
        },
      ],
      commentsCount: 1,
      sharesCount: 0,
    },
    {
      author: sahinur._id,
      authorName: sahinur.name,
      authorUsername: sahinur.username,
      authorTier: sahinur.tier,
      authorLevel: sahinur.level,
      category: 'all',
      text: 'New to the community! Excited to connect with everyone here.',
      likes: [{ userId: dipika._id, username: dipika.username }],
      likesCount: 1,
      comments: [],
      commentsCount: 0,
      sharesCount: 0,
    },
  ];

  await Post.insertMany(samplePosts);
  console.log(`Seeded ${createdUsers.length} users and ${samplePosts.length} posts.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
