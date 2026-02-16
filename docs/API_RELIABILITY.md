# API Reliability & Error Handling

AniMoShow uses multiple external APIs (TMDB, AniList) which can sometimes be unreliable due to rate limits, timeouts, or server issues. We've implemented comprehensive error handling to ensure the app remains functional even when APIs fail.

## Key Resilience Features

### 1. **Automatic Retry with Exponential Backoff**

Both TMDB and AniList API calls automatically retry failed requests up to 3 times with exponential backoff:

- **1st retry**: Wait 1 second
- **2nd retry**: Wait 2 seconds
- **3rd retry**: Wait 4 seconds

This handles temporary network glitches and rate limit issues.

```typescript
// Example from src/lib/tmdb.ts
for (let attempt = 0; attempt <= retries; attempt++) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (res.ok) return data;
    
    // Retry on rate limits (429) or server errors (5xx)
    if (res.status === 429 || res.status >= 500) {
      const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
      await sleep(delay);
      continue;
    }
  } catch (error) {
    // Handle timeout or network errors
  }
}
```

### 2. **In-Memory Caching**

All API responses are cached in memory for 1 hour (3600s). This:
- Reduces API calls significantly
- Improves performance
- Prevents hitting rate limits
- Provides instant responses for repeated requests

```typescript
// Cache key based on full URL or query
const cached = tmdbCache.get(cacheKey);
if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
  return cached.data;
}
```

### 3. **Request Timeouts**

All API requests have a 15-second timeout to prevent hanging:

```typescript
fetch(url, { signal: AbortSignal.timeout(15000) })
```

If a request times out, it's automatically retried.

### 4. **Graceful Fallbacks**

API endpoints return useful data even when external APIs fail:

#### Trending API (`/api/trending`)
- Falls back to mock data if APIs fail completely
- Uses `Promise.allSettled` to show partial results if only some sources fail
- Example: If AniList fails but TMDB succeeds, you still get movies/TV

#### Search API (`/api/search`)
- Catches errors per source (TMDB, AniList) individually
- Returns combined results from successful sources
- Falls back to mock search results if all sources fail

#### Browse API (`/api/browse`)
- Falls back to top-rated content if filtering fails
- Returns trending content as last resort
- Always returns valid JSON, never 500 errors

### 5. **Partial Success Handling**

When fetching from multiple sources, we use `Promise.allSettled` instead of `Promise.all`:

```typescript
const [movies, tv, anime] = await Promise.allSettled([
  getTrending("movie", "week"),
  getTrending("tv", "week"),
  getTrendingAnime(1, 10),
]);

const results = [
  ...(movies.status === "fulfilled" ? movies.value : []),
  ...(tv.status === "fulfilled" ? tv.value : []),
  ...(anime.status === "fulfilled" ? anime.value : []),
];
```

This ensures you get partial results even if one API fails.

## Common Error Scenarios

### Rate Limiting (429)
**What happens**: TMDB/AniList limits exceeded
**Our response**: 
- Wait and retry with exponential backoff
- Use cached data if available
- Fall back to mock data if retries fail

### Timeout
**What happens**: Request takes longer than 15 seconds
**Our response**:
- Abort the request
- Retry immediately (timeout may be temporary)
- Use cache or fallback after retries exhausted

### Server Error (500-599)
**What happens**: External API has internal issues
**Our response**:
- Retry with backoff (server may recover)
- Use cached results
- Fall back to alternative data source

### Network Error
**What happens**: No internet or DNS failure
**Our response**:
- Retry after delay
- Use cached data
- Show graceful error state

## Monitoring API Health

Check server logs for patterns:

```bash
# Look for frequent errors
grep "API error" logs.txt

# Check retry patterns
grep "retrying" logs.txt
```

Common log messages:
- `TMDB API 429, retrying in 2000ms` — Rate limit hit, will retry
- `AniList API timeout, retrying` — Slow response, will retry
- `All trending sources failed` — Complete failure, using fallback

## Best Practices

### For Development

1. **Always handle loading states** in components
2. **Show empty states gracefully** when no data
3. **Don't assume API calls succeed** — always `.catch()`
4. **Use mock data** for development when possible

### For Production

1. **Monitor rate limits** — adjust cache TTL if needed
2. **Consider upgrading API tier** if hitting limits frequently
3. **Set up error tracking** (Sentry, LogRocket, etc.)
4. **Monitor cache hit rate** to optimize performance

## Configuration

### Cache TTL
Default: 1 hour (3600000ms)

To change, update `CACHE_TTL` in:
- `src/lib/tmdb.ts`
- `src/lib/anilist.ts`

### Retry Count
Default: 3 retries

To change, update the `retries` parameter in `tmdbFetch` and `anilistQuery`

### Timeout Duration
Default: 15 seconds (15000ms)

To change, update `AbortSignal.timeout(15000)` in fetch calls

## Future Improvements

- [ ] Redis cache for cross-request caching
- [ ] Circuit breaker pattern for failing APIs
- [ ] API health dashboard
- [ ] Automatic fallback source switching
- [ ] Request deduplication for concurrent identical requests
- [ ] Metrics and monitoring integration
