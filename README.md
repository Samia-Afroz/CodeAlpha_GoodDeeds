# 🌱 GoodDeeds — *Small Acts, Big Changes.*

GoodDeeds is a full-stack social media platform that encourages kindness, charity, volunteering, environmental protection, animal welfare and community service. Users share their good deeds, follow inspiring people, like and comment on posts, and get notified when others appreciate their work.

> Built for **CodeAlpha Full Stack Development Internship — Task 2 (Social Media Platform)**.

![Node](https://img.shields.io/badge/Node.js-18%2B-3c873a) ![Express](https://img.shields.io/badge/Express-4-black) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| Area | What it does |
|---|---|
| 🔐 Authentication | Register / login with **bcrypt**-hashed passwords and **JWT** tokens; login by email *or* username |
| 🙋 Profiles | Profile picture, bio, location, join date, post/follower/following counts, edit profile |
| 📰 Feed | "Everyone" and "Following" feeds, pagination ("Load more"), category filters |
| ✍️ Posts | Create / edit / delete posts with text, category and optional image (Multer uploads) |
| ❤️ Likes | Like / unlike, see who liked a post |
| 💬 Comments | Add comments, delete your own (post owners can delete any comment on their post) |
| 🤝 Follow | Follow / unfollow, followers & following lists, "People to follow" suggestions |
| 🔎 Search | Search people (name / username) and posts (text) with category filter |
| 🔔 Notifications | Like, comment and follow notifications, unread badge, mark as read |
| 🧭 Categories | Charity, Environment, Helping People, Animal Welfare, Education, Community Service, Random Acts of Kindness |
| 📄 Pages | Landing, Login, Register, Feed, Profile, Edit Profile, Single Post, Search, Notifications, About |
| 📱 Design | Responsive pastel green + sky blue theme, rounded cards, soft shadows, smooth transitions |

---

## 🛠 Tech stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (no framework)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB + Mongoose
- **Libraries:** bcryptjs, jsonwebtoken, multer, express-validator, dotenv, morgan, nodemon (dev)

---

## 🚀 Setup on Windows (step by step, from zero)

### Phase 1 — Install the software

1. **Node.js (LTS)** → https://nodejs.org → download the **LTS** Windows Installer (.msi) → Next → Next → Finish (keep "Add to PATH" ticked).
2. **MongoDB Community Server** → https://www.mongodb.com/try/download/community → Platform *Windows*, Package *msi* → install with **"Complete"** setup and keep **"Install MongoD as a Service"** ticked (MongoDB then starts automatically with Windows). Also tick **MongoDB Compass** (a visual database viewer).
3. **Visual Studio Code** → https://code.visualstudio.com (you already have it). Helpful extensions: *ESLint*, *Prettier*, *Live Server is NOT needed* (Express serves the frontend).
4. **Git (optional, for GitHub)** → https://git-scm.com/download/win

Close and reopen VS Code, then open its terminal (**Terminal → New Terminal**) and check:

```bash
node -v
npm -v
```

Both should print version numbers (Node 18 or newer).

> **No MongoDB install?** Use free **MongoDB Atlas** instead (https://www.mongodb.com/cloud/atlas): create a free M0 cluster → *Database Access* → add a user → *Network Access* → "Allow access from anywhere" (or your IP) → *Connect → Drivers* → copy the `mongodb+srv://...` string into `MONGO_URI` in `.env` (put `/gooddeeds` before the `?`).

### Phase 2 — Get the project

Unzip the project (e.g. to `C:\Projects\gooddeeds`), then in VS Code: **File → Open Folder → gooddeeds**.

### Phase 3 — Install packages

In the VS Code terminal (inside the `gooddeeds` folder):

```bash
npm install
```

This installs everything from `package.json` (express, mongoose, bcryptjs, jsonwebtoken, multer, express-validator, dotenv, morgan, nodemon).

> Building from an empty folder instead? The same packages can be installed with:
> `npm init -y`
> `npm install express mongoose bcryptjs jsonwebtoken multer express-validator dotenv morgan`
> `npm install --save-dev nodemon`

### Phase 4 — Environment variables

```bash
copy .env.example .env
```

Open `.env` and set a long random `JWT_SECRET`. The default `MONGO_URI=mongodb://127.0.0.1:27017/gooddeeds` works with a local MongoDB install.

### Phase 5 — Add demo data (optional but recommended)

```bash
npm run seed
```

Creates 6 users, 14 posts, likes, comments, follows and notifications. **All demo passwords are `password123`** — e.g. log in as `ayesha` / `password123`.
⚠️ Running the seed **deletes** existing GoodDeeds data.

### Phase 6 — Run

```bash
npm run dev      # development (auto-restarts on file changes)
# or
npm start        # normal
```

Open **http://localhost:5000** 🎉

---

## 🧪 Testing checklist

1. **Landing** → `http://localhost:5000` loads with hero, features, categories.
2. **Register** a new account → you land on the feed with a welcome toast.
3. **Create a post** with text + category + photo → it appears at the top of the feed; the image is saved in `uploads/posts/`.
4. **Edit** the post (⋯ menu) → change text, category, replace or remove the photo.
5. **Like** a post → heart turns pink, counter updates; click the "likes" count to see who liked it.
6. **Comment** → open comments, add one, delete it.
7. **Follow** someone from "People to follow" → switch to the **Following** tab → their posts appear.
8. Open a **profile** (click a name) → follow/unfollow, open Followers / Following lists, filter their posts by category.
9. **Edit profile** → upload an avatar, change bio and location.
10. **Search** for a name (People tab) and a word like `tree` (Good deeds tab), try category chips.
11. Log in as a **second user** in a private/incognito window, like + comment on the first user's post, follow them → back in the first window the 🔔 badge shows the count; open **Notifications**, click one, "Mark all as read".
12. **Category filters** in the left sidebar (or chips on mobile).
13. Resize the browser (or DevTools → device toolbar) to check the **mobile layout**.
14. Check MongoDB Compass → database `gooddeeds` → collections `users`, `posts`, `comments`, `notifications`.

### Testing the API with Postman / Thunder Client (VS Code extension)

1. `POST http://localhost:5000/api/auth/login` with JSON body `{ "identifier": "ayesha", "password": "password123" }`
2. Copy the `token` from the response.
3. For every other request add the header `Authorization: Bearer <token>`.
4. For image uploads use **Body → form-data** with fields `text`, `category`, and a **File** field named `image` (posts) or `avatar` (profile).

---

## 📡 REST API

All routes except register/login require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | `{ name, username, email, password }` |
| POST | `/api/auth/login` | `{ identifier, password }` (identifier = email or username) |
| GET | `/api/auth/me` | Current user |
| GET | `/api/users/search?q=` | Search users |
| GET | `/api/users/suggestions` | 5 random users you don't follow |
| PUT | `/api/users/me` | Update profile (form-data: `name`, `bio`, `location`, `avatar`, `removeAvatar`) |
| GET | `/api/users/:username` | Profile + counts + `isFollowing` |
| POST | `/api/users/:id/follow` | Toggle follow / unfollow |
| GET | `/api/users/:id/followers` | Followers list |
| GET | `/api/users/:id/following` | Following list |
| GET | `/api/posts?feed=all\|following&category=&q=&author=&page=&limit=` | List posts |
| POST | `/api/posts` | Create (form-data: `text`, `category`, `image`) |
| GET | `/api/posts/:id` | Single post |
| PUT | `/api/posts/:id` | Edit own post (form-data: `text`, `category`, `image`, `removeImage`) |
| DELETE | `/api/posts/:id` | Delete own post (+ its comments & notifications) |
| POST | `/api/posts/:id/like` | Toggle like / unlike |
| GET | `/api/posts/:id/likes` | Users who liked |
| GET | `/api/posts/:postId/comments` | Comments of a post |
| POST | `/api/posts/:postId/comments` | `{ text }` |
| DELETE | `/api/comments/:id` | Delete comment (comment author or post author) |
| GET | `/api/notifications` | Latest 50 notifications |
| GET | `/api/notifications/unread-count` | `{ count }` |
| PUT | `/api/notifications/read-all` | Mark all read |
| PUT | `/api/notifications/:id/read` | Mark one read |

---

## 🗄 Database schemas

- **User** — name, username (unique, lowercase), email (unique), password (hashed, hidden), bio, location, avatar, `followers[]` → User, `following[]` → User, timestamps
- **Post** — author → User, text (≤1000), image, category (enum of 7), `likes[]` → User, commentsCount, timestamps
- **Comment** — post → Post, author → User, text (≤500), timestamps
- **Notification** — recipient → User, sender → User, type (`like` / `comment` / `follow`), post → Post (optional), read, timestamps

---

## 🖼 Images

The site works without any photos (pastel gradients + emoji are shown), but real photos make it shine. See **`public/images/README.md`** for the exact file names and search keywords. Free sources: [Unsplash](https://unsplash.com), [Pexels](https://www.pexels.com), [Pixabay](https://pixabay.com). Use Pinterest only for inspiration — its images are usually not licensed for reuse.

---

## 🩺 Common errors & fixes

| Error | Fix |
|---|---|
| `'node' is not recognized` | Reinstall Node.js with "Add to PATH" ticked, then **restart VS Code**. |
| `MongoDB connection failed ... ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running. Press **Win + R → `services.msc`** → find **MongoDB Server** → *Start*. Or use Atlas. |
| `MONGO_URI is missing` / `JWT_SECRET is missing` | You didn't create `.env`. Run `copy .env.example .env`. |
| `EADDRINUSE: address already in use :::5000` | Another server is running. Stop it (Ctrl + C) or change `PORT` in `.env`. |
| `npm : running scripts is disabled on this system` (PowerShell) | Run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or switch the VS Code terminal to **Command Prompt**. |
| Atlas: `bad auth : authentication failed` | Wrong DB username/password in the URI; special characters in the password must be URL-encoded. |
| Atlas: connection timeout | Add your IP in Atlas **Network Access**. |
| `Image is too large (max 5 MB)` | Compress the image (e.g. https://squoosh.app). |
| Uploaded images don't show | Make sure you open the site via `http://localhost:5000`, not by double-clicking the HTML file. |
| Logged out unexpectedly | Your token expired (7 days) or `JWT_SECRET` changed — just log in again. |
| `Username is already taken` after seeding | The seed created that username; pick another or log in with it. |

---

## 🔒 Security notes

- Passwords hashed with bcrypt (10 salt rounds), never returned by the API.
- JWT sent in the `Authorization` header; protected routes verify it on every request.
- All input validated with express-validator + Mongoose schema validation.
- Uploads limited to images ≤ 5 MB with randomised file names.
- User text is HTML-escaped on the frontend to prevent XSS; search terms are regex-escaped.
- Owners-only checks for editing/deleting posts and comments.

---

## 👩‍💻 Author

**Samia Afroz** — CSE graduate, BRAC University · Full Stack Developer Intern at CodeAlpha
GitHub: [@Samia-Afroz](https://github.com/Samia-Afroz)

## 📜 License

MIT
