/*
 * Seed script - fills the database with demo users, posts, comments,
 * likes, follows and notifications.
 *   Run:  npm run seed
 * WARNING: this DELETES all existing GoodDeeds data first.
 * Every demo account uses the password:  password123
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

const PASSWORD = 'password123';

const usersData = [
  { name: 'Ayesha Rahman', username: 'ayesha', email: 'ayesha@gooddeeds.dev', bio: 'Weekend volunteer and everyday kindness believer 🌱', location: 'Dhaka, Bangladesh' },
  { name: 'Rahim Uddin', username: 'rahim_volunteer', email: 'rahim@gooddeeds.dev', bio: 'Community kitchen organiser. Food is love.', location: 'Chattogram, Bangladesh' },
  { name: 'Nadia Green', username: 'nadia.green', email: 'nadia@gooddeeds.dev', bio: 'Tree planter, river cleaner, climate optimist 🌍', location: 'Sylhet, Bangladesh' },
  { name: 'Tanvir Hasan', username: 'paws_with_tanvir', email: 'tanvir@gooddeeds.dev', bio: 'Feeding and rescuing street dogs & cats 🐾', location: 'Dhaka, Bangladesh' },
  { name: 'Farhan Kabir', username: 'eduhelp_farhan', email: 'farhan@gooddeeds.dev', bio: 'Free weekend classes for kids who cannot afford tuition 📚', location: 'Rajshahi, Bangladesh' },
  { name: 'Mira Chowdhury', username: 'kindness_mira', email: 'mira@gooddeeds.dev', bio: 'Collector of random acts of kindness ✨', location: 'Khulna, Bangladesh' },
];

// author = index into usersData
const postsData = [
  { author: 1, category: 'Charity', text: 'Our community kitchen served 250 warm meals today! Huge thanks to everyone who donated rice, lentils and vegetables. Next drive is Friday — all hands welcome.', image: '/images/seed/community-meals.jpg' },
  { author: 2, category: 'Environment', text: 'Planted 120 saplings along the riverbank with 30 amazing volunteers. Mango, jackfruit and neem — shade and fruit for the next generation 🌳', image: '/images/seed/riverbank-planting.jpg' },
  { author: 3, category: 'Animal Welfare', text: 'Meet Lucky! Found him with an injured paw near the bus stand. After two weeks of care he is running again. Looking for a loving forever home ❤️' },
  { author: 4, category: 'Education', text: 'Week 12 of our free Saturday classes: 40 kids learning maths, English and basic coding on two donated laptops. If you have an old laptop gathering dust, it can change a life.', image: '/images/seed/free-classes.jpg' },
  { author: 5, category: 'Random Acts of Kindness', text: 'Stopped to sit with an elderly woman sorting her bags on the street today. We shared some food and a long chat — she said nobody had stopped for her in years. Small act, big smile 😊', image: '/images/seed/kindness-street.jpg' },
  { author: 0, category: 'Community Service', text: 'Spent the weekend helping repaint the local primary school with neighbours. Bright colours, happy classrooms!' },
  { author: 2, category: 'Environment', text: 'Beach clean-up result: 85 kg of plastic removed in three hours. Please carry a reusable bag and bottle — the ocean thanks you 🌊' },
  { author: 1, category: 'Helping People', text: 'Winter blanket drive update: 400 blankets distributed in the northern districts. Thank you to every single donor.' },
  { author: 3, category: 'Animal Welfare', text: 'Installed 10 water bowls for street animals around Dhanmondi before the summer heat. Refill one if you pass by!', image: '/images/seed/water-for-strays.jpg' },
  { author: 4, category: 'Education', text: 'Started a mini library at the tea stall corner — take a book, leave a book. Already 60 books in the first week 📚' },
  { author: 5, category: 'Helping People', text: 'Spent the afternoon at the elderly care home with friends — hand massages, old stories and so much laughter. Kindness connects generations 💛', image: '/images/seed/elderly-care.jpg' },
  { author: 0, category: 'Charity', text: 'Collected 150 school kits (bags, notebooks, pencils) for children in flood-affected areas. Thank you, BRACU friends, for showing up!' },
  { author: 5, category: 'Random Acts of Kindness', text: 'Left sticky notes with kind messages on every desk in the library this morning. Watching people smile while reading them = priceless.' },
  { author: 2, category: 'Environment', text: 'Spent Sunday clearing litter and invasive plants from the forest trail with 25 volunteers. The native saplings finally have room to grow 🌲', image: '/images/seed/forest-volunteers.jpg' },
];

const follows = [
  [0, 1], [0, 2], [0, 3], [0, 5],
  [1, 0], [1, 2], [1, 4],
  [2, 0], [2, 1], [2, 3],
  [3, 0], [3, 2], [3, 5],
  [4, 0], [4, 1],
  [5, 0], [5, 2], [5, 3], [5, 4],
];

// [postIndex, userIndex]
const likes = [
  [0, 0], [0, 2], [0, 5], [1, 0], [1, 1], [1, 3], [1, 5], [2, 0], [2, 2], [2, 5],
  [3, 0], [3, 1], [4, 0], [4, 2], [4, 3], [5, 1], [5, 2], [5, 5], [6, 0], [6, 3],
  [7, 0], [7, 4], [8, 2], [8, 5], [9, 0], [10, 3], [11, 1], [11, 2], [11, 4], [12, 0], [13, 5],
];

// [postIndex, userIndex, text]
const comments = [
  [0, 0, 'This is so inspiring, Rahim! Count me in for Friday.'],
  [0, 5, 'Beautiful work. Sending love to the whole team ❤️'],
  [1, 0, 'Riverbank looks amazing already 🌿'],
  [1, 3, 'Next time I am bringing my volunteers too!'],
  [2, 5, 'Lucky is adorable! Sharing with friends who want a dog.'],
  [2, 0, 'Thank you for taking care of him 🐶'],
  [3, 1, 'I have an old laptop — will drop it off this week.'],
  [4, 2, 'This made my day. Faith in humanity restored!'],
  [5, 2, 'Love the colours you chose!'],
  [6, 0, 'Incredible effort. Plastic-free challenge accepted.'],
  [11, 4, 'Happy to help again next time!'],
  [11, 2, 'So proud of this community 💚'],
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB. Clearing old data...');

  await Promise.all([User.deleteMany(), Post.deleteMany(), Comment.deleteMany(), Notification.deleteMany()]);

  // Users (created one by one so the password hashing hook runs)
  const users = [];
  for (const u of usersData) {
    users.push(await User.create({ ...u, password: PASSWORD }));
  }
  console.log(`Created ${users.length} users`);

  // Follows
  const notifications = [];
  for (const [a, b] of follows) {
    users[a].following.push(users[b]._id);
    users[b].followers.push(users[a]._id);
    notifications.push({ type: 'follow', sender: users[a]._id, recipient: users[b]._id });
  }
  await Promise.all(users.map((u) => u.save()));

  // Posts - spread createdAt over the last few days so the feed looks natural
  const now = Date.now();
  const posts = [];
  for (let i = 0; i < postsData.length; i += 1) {
    const p = postsData[i];
    const createdAt = new Date(now - (postsData.length - i) * 5 * 60 * 60 * 1000);
    posts.push(
      await Post.create({
        author: users[p.author]._id,
        text: p.text,
        category: p.category,
        image: p.image || '',
        createdAt,
        updatedAt: createdAt,
      })
    );
  }
  console.log(`Created ${posts.length} posts`);

  // Likes
  for (const [pi, ui] of likes) {
    posts[pi].likes.push(users[ui]._id);
    if (String(posts[pi].author) !== String(users[ui]._id)) {
      notifications.push({ type: 'like', sender: users[ui]._id, recipient: posts[pi].author, post: posts[pi]._id });
    }
  }

  // Comments
  for (const [pi, ui, text] of comments) {
    await Comment.create({ post: posts[pi]._id, author: users[ui]._id, text });
    posts[pi].commentsCount += 1;
    if (String(posts[pi].author) !== String(users[ui]._id)) {
      notifications.push({ type: 'comment', sender: users[ui]._id, recipient: posts[pi].author, post: posts[pi]._id });
    }
  }
  // Keep updatedAt equal to createdAt so seeded posts are not shown as "edited"
  posts.forEach((p) => { p.updatedAt = p.createdAt; });
  await Promise.all(posts.map((p) => p.save({ timestamps: false })));
  console.log(`Created ${comments.length} comments and ${likes.length} likes`);

  await Notification.insertMany(notifications);
  console.log(`Created ${notifications.length} notifications`);

  console.log('\nSeed complete! Log in with any of these accounts (password: password123):');
  users.forEach((u) => console.log(`  ${u.email}   or username: ${u.username}`));

  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error('Seeding failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
