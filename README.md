# AniMoShow

AI-powered entertainment recommendation platform for movies, TV shows, and anime. Built with Next.js 15, PostgreSQL (Supabase), and OpenAI.

## Features

### Core
- 🎬 **Universal Search** — Movies, TV shows, and anime from TMDB + AniList
- 🤖 **AI Recommendations** — GPT-powered content analysis and personalized suggestions
- 🎭 **Mood-Based Discovery** — Find content by emotional vibe, not just genre
- 📊 **Aggregated Ratings** — TMDB, AniList, IMDb (via TMDB), all in one place
- 📺 **Streaming Availability** — Real-time "where to watch" via JustWatch/TMDB
- 📅 **Release Schedule** — Track upcoming movies, TV shows, and anime

### User Features
- ⭐ **Rate & Track** — Personal ratings synced to profile, taste profile generation
- 📚 **Watchlist** — Want to watch, watching, completed, dropped status tracking
- 🗂️ **Playlists** — Create and organize collections of titles
- 📥 **Import Ratings** — Letterboxd CSV & MyAnimeList XML/API import
- 💬 **Community Chat** — Live chat with real-time presence (Supabase Realtime)
- 💭 **Title Comments** — Per-title discussion threads with live updates
- 🔍 **Advanced Filters** — Browse by genre, year, rating, sort options
- ⚙️ **Settings** — Profile customization, streaming region, preferences

### AI Capabilities
- 🧠 **Semantic Search** — Vector embeddings for "vibes-based" discovery
- 💬 **Conversational AI** — Ask questions about any title, get detailed analysis
- 🎯 **Smart Recommendations** — RAG-powered suggestions based on your taste profile
- 🌈 **Mood Engine** — Emotional interpretation of queries ("I need comfort food TV")

## Tech Stack

- **Framework**: Next.js 15 (App Router, React Server Components, Turbopack)
- **Language**: TypeScript
- **Database**: PostgreSQL with pgvector (Supabase)
- **Auth**: Supabase Auth with Google OAuth
- **Styling**: Tailwind CSS v4, Framer Motion
- **AI**: OpenAI GPT-4o-mini + text-embedding-3-small
- **APIs**: TMDB, AniList GraphQL, JustWatch (via TMDB)
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

1. **Node.js 18+** and npm
2. **Supabase account** — [supabase.com](https://supabase.com)
3. **TMDB API key** — [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
4. **OpenAI API key** — [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd animoshow

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Fill in your API keys in .env.local
```

### Environment Variables

See `.env.example` for the full list. Key variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# APIs
TMDB_API_KEY=your_tmdb_api_key
OPENAI_API_KEY=sk-...

# Optional
ANILIST_API_URL=https://graphql.anilist.co
```

### Database Setup

1. Run migrations in Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_comments_and_chat.sql`
   - `supabase/migrations/003_playlists.sql`

2. Enable pgvector extension:
   ```sql
   create extension if not exists vector;
   ```

3. Seed embeddings (after first run):
   ```bash
   curl -X POST http://localhost:3000/api/embeddings/seed
   ```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## API Reliability

AniMoShow handles external API failures gracefully with:
- **Automatic retries** with exponential backoff (up to 3 attempts)
- **In-memory caching** (1 hour TTL) to reduce API calls
- **Request timeouts** (15 seconds) to prevent hanging
- **Graceful fallbacks** to mock/cached data when APIs fail
- **Partial results** — show available data even if some sources fail

See [docs/API_RELIABILITY.md](docs/API_RELIABILITY.md) for details.

## Project Structure

```
animoshow/
├── src/
│   ├── app/                    # Next.js App Router pages & API routes
│   │   ├── api/                # Backend API endpoints
│   │   ├── auth/               # Authentication pages
│   │   ├── title/[id]/         # Title detail pages
│   │   └── ...                 # Other pages
│   ├── components/             # React components
│   │   ├── ai/                 # AI-related UI
│   │   ├── auth/               # Auth components
│   │   ├── layout/             # Navbar, Footer
│   │   ├── shared/             # Reusable components
│   │   ├── title/              # Title-specific components
│   │   └── user/               # User features
│   ├── lib/                    # Core utilities
│   │   ├── ai/                 # OpenAI integration, RAG, embeddings
│   │   ├── importers/          # Letterboxd/MAL parsers
│   │   ├── supabase/           # Supabase clients
│   │   ├── anilist.ts          # AniList API client
│   │   ├── tmdb.ts             # TMDB API client
│   │   └── ...                 # Other utilities
│   └── types/                  # TypeScript definitions
├── supabase/migrations/        # Database migrations
├── docs/                       # Documentation
└── public/                     # Static assets
```

## Key Features Implementation

### Playlists
- Create, edit, delete playlists (public/private)
- Add/remove titles from playlists
- View playlist detail with all items
- Accessible from title pages and user dropdown

### Advanced Browse Filters
- Genre, year, min rating, sort-by filters
- Client-side filtering with pagination
- Integrated on Movies and TV Shows pages

### User Settings
- Profile tab: Display name, username, bio
- Preferences tab: Streaming region, adult content toggle
- Persisted to Supabase profiles table

### Search History
- Recent searches stored in localStorage (max 10)
- Trending searches shown on search page
- Quick-search shortcuts for popular titles

## Development

### Build for Production

```bash
npm run build
```

### Lint & Type Check

```bash
npm run lint
npm run type-check
```

### Common Issues

**Rate Limits**: If you hit TMDB/AniList rate limits frequently, consider:
- Increasing cache TTL in `src/lib/tmdb.ts` and `src/lib/anilist.ts`
- Upgrading to TMDB's paid tier
- Using mock data for development

**Embeddings**: If AI features aren't working:
1. Check OpenAI API key is valid
2. Ensure pgvector is enabled in Supabase
3. Run the seed endpoint: `curl -X POST http://localhost:3000/api/embeddings/seed`

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Manual

1. Build: `npm run build`
2. Start: `npm start`
3. Ensure environment variables are set

## Contributing

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT

## Acknowledgments

- Data from [TMDB](https://www.themoviedb.org/) and [AniList](https://anilist.co/)
- Streaming availability from [JustWatch](https://www.justwatch.com/) via TMDB
- Powered by [OpenAI](https://openai.com/), [Supabase](https://supabase.com/), and [Vercel](https://vercel.com/)
