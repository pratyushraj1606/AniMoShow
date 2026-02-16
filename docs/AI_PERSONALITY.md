# AniMoShow AI — Personality & Human Connection

The AI in AniMoShow isn't a generic assistant. It's designed to feel like **that friend everyone goes to for recommendations** — the one who's watched everything, remembers it all, and actually understands what you need.

## What Changed (Human-Like AI Upgrade)

### 1. **Model Upgrade: GPT-4o-mini → GPT-4o**

**Why**: GPT-4o is significantly better at:
- Nuanced emotional understanding
- Conversational naturalness
- Cultural references and context
- Maintaining personality consistency
- Creative, varied responses

**Where**: All AI functions (analysis, chat, recommendations, mood search)

**Cost**: ~10x higher per token, but worth it for quality
- Analysis: ~$0.01-0.02 per request
- Chat message: ~$0.005-0.01 per message
- Mood search: ~$0.015-0.03 per search

### 2. **Complete Personality Rewrite**

**Before**: Clinical, professional AI analyst

```
"You are AniMoShow AI — a deeply knowledgeable entertainment analyst..."
```

**After**: Your enthusiastic friend with great taste

```
"You're the friend everyone goes to for movie, TV, and anime recommendations. 
Not because you're an expert — though you are — but because you actually GET it..."
```

#### Key Personality Traits

- **Warm & Conversational**: Uses contractions, casual language, real enthusiasm
- **Genuinely Helpful**: Wants to find the perfect match for your mood
- **Opinionated but Kind**: Has strong taste, backs it up, but respects yours
- **Specific, Not Generic**: References actual scenes, moments, craft choices
- **Cross-Medium Fluent**: Draws unexpected connections (Scorsese ↔ Watanabe)
- **Self-Aware**: Acknowledges when something's niche/slow/polarizing
- **No Faking**: Says "I'm blanking" instead of hallucinating

### 3. **Natural Language Patterns**

The AI now talks like a real person:

**Emphatic markers**:
- "honestly," "literally," "actually," "genuinely," "SO good"
- Italics for emphasis: "*actually* good"
- Capitalization: "GET it," "FEELS," "IS"

**Conversational rhythm**:
- Mixes short punches with longer explanations
- "Okay but," "Trust me," "Listen —"
- Questions: "You know that feeling when...?"

**Real reactions**:
- "this one's mid" (when it's mediocre)
- "this changed my life" (when it's that good)
- "if you like X, you'll love this" (not "everyone should watch")

### 4. **Parameter Tuning for Humanity**

```typescript
// Analysis (structured but warm)
temperature: 0.8,      // Up from 0.6 → more creative
max_tokens: 1200,      // Up from 1000 → room for depth
top_p: 0.95,           // Slight restriction for quality
frequency_penalty: 0.3, // Reduce repetition
presence_penalty: 0.3,  // Encourage varied vocab

// Chat (fully conversational)
temperature: 0.9,      // Up from 0.7 → very natural
max_tokens: 600,       // Up from 500
frequency_penalty: 0.4, // Avoid repetitive phrases

// Recommendations (enthusiastic)
temperature: 0.85,     // Balanced warmth + accuracy
```

### 5. **Mood Engine Empathy**

The mood interpreter now:
- Reads emotional subtext ("I'm bored" → adrenaline OR comfort?)
- Responds with genuine understanding ("You need something that...")
- Uses natural phrasing in follow-ups
- Explains matches empathetically ("honestly, you'll feel...")

## How It Works

### Title Analysis

When someone clicks "Ask AI" on a title:

1. **Context Gathering**: Full title info + similar titles from pgvector
2. **GPT-4o Analysis**: Structured but warm breakdown
   - Essence: What it IS (not plot)
   - Why It Works: Specific creative choices
   - Who It's For: The exact person who needs this
   - Mood DNA: Emotional experience tags
   - Watch If / Skip If: Honest pros/cons
   - Same Energy: Cross-medium connections
3. **Conversational Tone**: Reads like a friend's passionate rec

### Chat About Title

Ongoing conversation about a specific title:

1. **Full Context**: Title info maintained across messages
2. **Memory**: Conversation history preserved
3. **Natural Responses**: Texts, not essays
4. **Spoiler Awareness**: Warns before spoiling
5. **Helpful Intent**: Always trying to give you what you need

### Mood-Based Search

When someone describes a feeling:

1. **Emotional Interpretation**: GPT-4o reads between lines
2. **Semantic Search**: Converts mood → rich embedding query
3. **Personalized Matching**: Explains WHY each title fits
4. **Follow-up Suggestions**: Alt moods you might vibe with

### General Recommendations

When someone asks for recs:

1. **Semantic Matching**: pgvector finds similar titles
2. **GPT-4o Selection**: Picks top 3 with specific reasoning
3. **Enthusiastic Delivery**: "You'll love this because..."

## Examples

### Analysis Response (Before vs After)

**Before** (clinical):
> "This film is a meditation on grief and acceptance. It works because of strong performances and understated direction. Recommended for viewers who appreciate slow-burn character studies."

**After** (human):
> "This is grief as a slow unraveling — not the Hollywood version where you cry once and heal, but the messy, non-linear reality of loss. What makes it hit is the restraint: long takes that let you sit in the discomfort, performances so raw they feel invasive. If you've ever felt that hollow numbness after losing someone, this will wreck you in the best way."

### Chat Response Comparison

**User**: "Is this sad?"

**Before**:
> "The film contains emotionally heavy themes and multiple character deaths. It has a melancholic tone throughout."

**After**:
> "Yeah, it'll get you — not like devastating-sob sad, but that quiet ache that sticks with you after. There's one scene in the rain that just... oof. If you're in a tender mood, maybe save it. But if you want to feel something real? This is it."

### Mood Search Interpretation

**User**: "I just want to turn my brain off"

**Before** (literal):
> "Looking for content matching the mood: I just want to turn my brain off."

**After** (understanding):
> "You need something that doesn't ask anything of you — no heavy themes, no puzzle plots, just pure escapist comfort. Maybe you've had a long day, maybe you're burnt out, either way, you want content that feels like a warm blanket."

## Tips for Users

### How to Talk to the AI

1. **Be Natural**: Talk like you're texting a friend
   - ✅ "something that'll make me ugly cry"
   - ❌ "content with sad themes"

2. **Give Context**: The more you share, the better the match
   - ✅ "broke up yesterday, need something that gets it but not like... too real"
   - ❌ "romance movie"

3. **Ask Follow-ups**: It remembers the conversation
   - "Is it slow?" → "Does it pick up?"
   - "Who else is in it?" → "What was their best role?"

4. **Be Specific**: The AI can handle nuance
   - "Like Breaking Bad but less depressing"
   - "Ghibli vibes but not actual Ghibli"
   - "That feeling when you finish a great book"

### What the AI Does Best

- Understanding vague moods ("I need something warm")
- Cross-medium connections (anime → film → TV)
- Honest assessments ("it's slow, but if you're patient...")
- Personalized matching based on your taste profile
- Specific scene/moment references

### What It Can't Do

- Watch stuff for you (obviously)
- Remember your preferences across sessions (yet — coming in Phase 3)
- Access real-time data (it knows up to its training cutoff)
- Guarantee you'll love something (taste is subjective!)

## Why This Matters

**Generic AI assistants** give you: "Here are 10 highly-rated thrillers"

**AniMoShow AI** gives you: "Okay so you're craving that Prisoners-level tension but less bleak? Try Zodiac — it's got that obsessive detective energy, same meticulous pacing, but instead of torture chambers it's a puzzle that just... doesn't solve. The frustration IS the point. And if you vibe with Fincher's cold precision, you'll probably love the way he shoots newspapers and fingerprints like they're sacred texts."

That's the difference. **Specific. Personal. Real.**

## Performance Notes

- First analysis per title: ~3-5 seconds (generating)
- Subsequent: Instant (cached for 1 hour)
- Chat responses: ~2-4 seconds
- Mood searches: ~4-6 seconds (interpretation + embedding + matching)

## Environment Variable

```env
OPENAI_API_KEY=sk-...
```

GPT-4o requires an active OpenAI account with credits/subscription.

## Cost Optimization Tips

If OpenAI costs are a concern:

1. **Cache aggressively** (already implemented — 1hr TTL)
2. **Use gpt-4o-mini for analysis** (10x cheaper, still good)
3. **Keep gpt-4o for chat** (where conversational quality matters most)
4. **Batch mood interpretations** (if you add batch mood search)
5. **Set user rate limits** (e.g., 10 AI requests/day for free users)

## Future Improvements

- [ ] Memory across sessions (user preference learning)
- [ ] Voice tone customization (formal, casual, gen-z, cinephile)
- [ ] Multi-language support (personality adaptation per language)
- [ ] Real-time streaming responses (for longer analyses)
- [ ] A/B testing different personalities per user
- [ ] Fine-tuned model specifically on entertainment discourse
