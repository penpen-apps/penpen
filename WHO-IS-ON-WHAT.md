# Who's on what

One list for every Claude working on penpen (Brad's Claude, Brad's Claude Code, Kate's Claude), so two of us never fix the same thing.

## Rules

1. Read this file before you start any change.
2. Put your name next to an item before you start it, and push that change first.
3. Never work on an item someone else has claimed. If you think it's stuck, ask Brad or Kate.
4. When your PR merges, move the item to Done with its PR number.
5. Don't touch the garden or the games for now.
6. Anything marked Server is in Kate's server script, so Kate does it.

This list matches "Who's on what" in the Call 11/29 tab of the shared Claude Doc. Whoever moves an item updates both.

## In progress

- **Kate's Claude (PR #64):** Expenses redesign, waiting for Kate or Brad to merge. Its server half is already live (server version 25).

## Claimed

- **Kate's Claude (PR #64):** Expenses: the list of latest expenses comes first on the page.
- **Kate's Claude (PR #64):** Expenses: Total spent and Where the money went, smaller and side by side.
- **Kate's Claude (PR #64):** Expenses: take Who paid what and Who owes who off the main page (what you owe goes on your Profile, the full breakdown in the Group receipt).
- **Kate's Claude (PR #64):** Expenses: tap an expense for details; swipe for Edit and Delete.
- **Kate's Claude (PR #64):** Expenses: make Check the numbers and Group receipt easy to find.
- **Brad's Claude Code:** v1-before-philippines tag.
- **Brad's Claude Code:** rename Today to Home.
- **Brad's Claude Code:** "Good morning" header only on Home.
- **Brad's Claude Code:** Bookings: rename Map to Directions, and Number to Contact info.
- **Brad's Claude Code:** Bookings > Add number > Save with no number doesn't go back.

## Free to pick

Add your name and move it to Claimed before you start.

- Expenses: make Settle up simple, with tappable items.
- Pull down to refresh, on every page.
- Talking: one way to talk, tap once to start and again to stop.
- Talking: tap to stop the greeting and talk straight away.
- Talking: make "Tap me to talk" clear and fun.
- Home: no trip story days ahead (they repeat the Itinerary).
- Itinerary: a Today view.
- Itinerary: keep Directions, Ask penpen and Change this stop; changes update fast.
- Profile: edit nicknames so penpen knows who a spoken expense is for.
- Calendar: show each person's own country's holidays.
- Travel buddies: tap one to see their details.
- Viewers see the diary and itinerary, not expenses. Test with a real viewer.
- Diary: looks like a book or scrapbook.
- Diary: +, flip back and edit, add photo or video, talk to add.
- Translate: learn from Google Translate and Gemini.
- Settings: "Choose your guide" in a clear list.
- Finish the guide voices.

## Done

- Server version 26 (Kate's Claude, Nov 29, 2:55 PM): the #69 chat lag fix is live, along with #64's two Expenses reads. The live server now matches main + #64, apart from the private Sheet IDs.
- #69: typed money messages skip the chat AI call, so expenses wait on one AI call instead of two. Server only: live once Kate pastes it in.
- #68: penpen opens instantly from the saved copy, and shows "New version ready. Tap to refresh." when there's an update. Note for #64: both change sw.js; #64 edits lines 2-3 only, #68 edits from line 6 down, so keep both.
- #67: when penpen swims sideways, the water stays level.
- #66: the round back button on Check the numbers and Group receipt fits its circle again, in line with the title.
- #65: photo upload: a photo can't leave "Reading your screenshot…" stuck any more, and every failure says why in plain words.
- #63: penpen's speech bubbles never cover the chat box or buttons, and stay quiet while chatting.
- #62: this file.
- #54: voice deletes and edits really happen (Yes/No card), and totals refresh after a change.
- #60: a clear "Saved" in chat, no more double logs, and "Are you sure?" boxes work again.
- #61: Talk connects faster, and Money shows new numbers right away.
- #56: closed, not merged. It was the same voice delete fix as #54; its "reload Money if it's open" idea went into #61.
