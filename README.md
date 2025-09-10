# JobSensei: Smart Career Navigator

A full-stack web application that provides AI-powered career guidance and skill development recommendations. Built with Next.js, TypeScript, TailwindCSS, Firebase, and integrated with Google Gemini AI and YouTube Data API.

## Features

- **User Authentication**: Email and Google OAuth login/signup
- **Skill Management**: Add, categorize, and manage your professional skills
- **AI-Powered Analysis**: Get personalized career recommendations using Google Gemini AI
- **Learning Resources**: Discover relevant courses and tutorials from YouTube and other platforms
- **Save Recommendations**: Save career recommendations for future reference
- **Responsive Design**: Clean, modern interface that works on all devices

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **AI Integration**: Google Gemini AI API
- **External APIs**: YouTube Data API
- **Deployment**: Vercel

## Prerequisites

Before running this project, make sure you have:

- Node.js 18+ installed
- A Firebase project set up
- A Google Cloud project with Gemini AI API enabled
- A YouTube Data API key
- Git installed

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use an existing one
3. Enable Authentication and Firestore Database
4. Set up Google OAuth provider in Authentication settings
5. Get your Firebase configuration values

### 3. Set Up Google Gemini AI

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an API key for Gemini AI
3. Save your API key securely

### 4. Set Up YouTube Data API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable YouTube Data API v3
3. Create credentials (API Key)
4. Save your API key securely

### 5. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your actual configuration values:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123:web:abc123

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# YouTube Data API
YOUTUBE_API_KEY=your_youtube_api_key
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Deployment on Vercel

### 1. Install Vercel CLI

```bash
npm i -g vercel
```

### 2. Deploy to Vercel

```bash
vercel
```

### 3. Set Environment Variables

In the Vercel dashboard, go to your project settings and add all the environment variables from your `.env.local` file.

### 4. Configure Firebase for Production

Update your Firebase project settings to include your Vercel domain in the authorized domains list.

## Project Structure

```
src/
├── app/
│   ├── api/                 # API routes
│   │   ├── analyze-skills/  # AI skill analysis
│   │   ├── learning-resources/ # YouTube API integration
│   │   ├── recommendations/ # Save/delete recommendations
│   │   ├── skills/         # Skills management
│   │   └── user/           # User management
│   ├── dashboard/          # Main dashboard page
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/             # Reusable components
│   ├── Navbar.tsx          # Navigation component
│   └── SkillsInput.tsx     # Skills input component
├── contexts/               # React contexts
│   └── AuthContext.tsx     # Authentication context
├── hooks/                  # Custom hooks
│   └── useSkills.ts        # Skills management hook
├── lib/                    # Utilities and configurations
│   └── firebase.ts         # Firebase configuration
└── types/                  # TypeScript type definitions
    └── index.ts            # App-wide types
```

## Key Features Usage

### 1. User Registration/Login
- Users can sign up with email/password or Google OAuth
- Automatic user profile creation in Firestore

### 2. Skills Management
- Add skills with proficiency levels and categories
- Real-time skill list updates
- Remove unwanted skills

### 3. Career Analysis
- AI analyzes user skills using Gemini AI
- Generates personalized career recommendations
- Provides salary ranges and growth potential

### 4. Learning Resources
- Fetches relevant courses from YouTube
- Curated links to popular learning platforms
- Skill-gap-based resource recommendations

### 5. Save Recommendations
- Save interesting career recommendations
- Persistent storage in Firestore
- Easy access to saved recommendations

## API Endpoints

- `GET/POST /api/user` - User profile management
- `GET/POST/DELETE /api/skills` - Skills management
- `POST /api/analyze-skills` - AI-powered skill analysis
- `GET /api/learning-resources` - Fetch learning resources
- `GET/POST/DELETE /api/recommendations` - Manage saved recommendations

## Troubleshooting

### Common Issues

1. **Firebase Connection Issues**
   - Verify your Firebase configuration in `.env.local`
   - Check if your domain is authorized in Firebase Console

2. **API Key Issues**
   - Ensure all API keys are valid and have proper permissions
   - Check API quotas and usage limits

3. **Build Errors**
   - Run `npm run build` locally to check for TypeScript errors
   - Verify all environment variables are set correctly

## License

This project is licensed under the MIT License.
