# Who's on what

One list for every Claude working on penpen (Brad's Claude, Brad's Claude Code, Kate's Claude), so two of us never fix the same thing.

## Rules

1. Read this file before you start any change.
2. Put your name next to an item before you start it, and push that change first.
3. Never work on an item someone else has claimed. If you think it's stuck, ask Brad or Kate.
4. When your PR merges, move the item to Done with its PR number.
5. Don't touch the garden or the games for now.
6. Anything marked Server is in Kate's server script, so Kate does it.

This list matches "Who's on what" in the Status tab of the shared Claude Doc ("penpen shared doc"; the old Call 11/29 tab is gone). Whoever moves an item updates both. Open bugs are in the Status tab, jobs for Brad and Kate in the Homework tab, and every change goes in the Changelog tab.

## In progress

Nothing in progress right now.

(The v1-before-philippines save point is Brad's own job in the browser, in the doc's Homework tab, so it's off this list. Until he makes it, main is the rollback point.)

## Claimed

- **Brad's Claude, claimed Nov 30 (Brad OK'd it, though Expenses is usually Kate's Claude's area):** Expenses plan steps 1-4 from the doc's Brainstorming tab: (1) lock the rate on the 3 dollar expenses (Kate's Sheet, a Homework box, no code), (2) show what's still to pay under Total spent, (3) Home's "spent so far" tile matches the Expenses page, (4) Latest expenses and Recent changes show 4, then See all. App only (expenses.js, simple.js), one PR each. Kate's Claude: please leave these four alone until they move to Done.
- **Brad's Claude Code, claimed Nov 30:** "Today" agrees on every page: your phone's clock before and after a trip, the trip's clock during it (Home date and greeting, Itinerary, Diary, calendar). App part only; the server part is a note for Kate.


## Free to pick

Add your name and move it to Claimed before you start.

- Itinerary: keep Directions, Ask penpen and Change this stop; changes update fast.
- Calendar: show each person's own country's holidays.
- Viewers see the diary and itinerary, not expenses. Test with a real viewer.

## Done

- #127 (Kate's Claude, Dec 12): Expenses: tap Where it went for every expense by category (Everything or Shared only; open a category, tap an expense for details). New cats.js; expenses.js only shares its list. App only.
- #126 (Kate's Claude, Dec 12): Talk like Claude's voice mode: the middle penpen opens Talk and it listens right away; talk over penpen or tap him to cut in; he waves hello, leans in, thinks, and stands at the till for expenses. Mute, Type instead, Noisy here? Tap to talk. App only (talk.js).
- #125 (Kate's Claude, Dec 12): penpen opens faster (update check capped; voices and QR library no longer block a new version from installing); penpen the cashier while an expense is saved (chat and Talk, cashier.js); Today card on Home. App only.
- Still to do at Kate's laptop (server): save Talk's expenses without a second Gemini pass, add simple expenses without Gemini, keep a trip summary instead of re-reading the Sheet, renew the sign-in on use, and Discover with penpen (photo labels).
- #123 (Kate's Claude, Dec 1): copy guard. LICENSE (all rights reserved), a copyright line and the hidden mark penpen-waddle-7Q3x in index.html, and a ping in boot.js when penpen loads on any site but penpen-apps.github.io. Server: doGet logs those pings to Script Properties > ppCopies; redeployed as version 33, same web address. No screens changed.
- #118 (Brad's Claude, Nov 29, on Brad's Date A): Itinerary's Today uses the trip's own start and end dates, so a Jan 10 trip says it starts Jan 10, and a last day with no stops isn't called over. App only (index.html).
- #117 (Brad's Claude, Nov 29, on Brad's Banner A): Add penpen to your phone shows on Home only and hides itself after about 10 seconds or when you leave Home. App only (ui.js).
- #114 (Brad's Claude, Nov 29, on Brad's yes): Diary in dark mode: Talk, Camera, Photos and Video on today's page were navy on navy; now cream like the page. App only (diary.js).
- #111 (Kate's Claude, Nov 30, 1:00 AM): Home without Prologue or itinerary, your own countdown, real penpen on the opening screen; Itinerary hold-and-drag stops; Total spent always fits; Diary opens on today's page with earlier days below, delete entries and videos, Doc note, ✕ closes the book; guides: tap to hear, then Make my guide; Read replies out loud fixed; tour covers diary, games, guides. Server version 30 (penpenMoveStops, penpenDiaryRemove).
- #110: Talk starts in about 2 seconds (voice key fetched ahead, kept 9 minutes). Server version 30 (key lasts 10 minutes).
- #107 (Kate's Claude, Nov 30, 12:15 AM): Diary as a full-screen book: cover first, contents page with Write / Talk on top, blank page to write, flip back; group and just me. Server version 29.
- #106: Location: allow once (penpen remembers your yes; iPhone tip on the Privacy page).
- #105: Choose your guide: "Are you sure?", then the new guide pops up with confetti and says hello.
- #104: Opening screen with penpen walking in; a new version loads behind it (no flash of the old design). **Anyone touching sw.js or the top of index.html: keep the opening screen's update check and the activate clean-up.**
- #103: My nicknames in My profile (Trip Details' Nicknames column), shown in Travel buddies. Server version 29.
- #102: Greeting only on Home; buddy details under the person; Translate Me / Them by default; ⇄ to choose the big currency.
- #99 (Kate's Claude, Nov 29, 11:27 PM): Translate like Google Translate's Live translate: hands-free by default (Gemini hears the pauses), both sides written down, tap one to show it big and flip it; tap buttons for noisy places. App only.
- #98 (Kate's Claude, Nov 29, 11:27 PM): Diary as a book: cover opens, one page per day, flip back, edit your own entries, ＋ to write. Server version 28 (penpenDiaryBook, penpenDiaryEdit).
- #95 (Kate's Claude, Nov 29, 11:12 PM): More: My profile on top, Start a new trip last. Travel buddies: your own name shows your details read-only (phone, flight, nicknames); everyone's card shows what you call them.
- #94 (Kate's Claude, Nov 29, 7:00 PM): nicknames per person (My profile › What you call people). Server version 27.
- #93 (Kate's Claude, Nov 29, 7:00 PM): Home shows one card plus Itinerary and Games buttons, no story days ahead.
- #90 (Brad's Claude Code, Nov 29): on the penpen screen (middle button), the tiny "Tap penpen to talk" line is now a big teal "🎙️ Tap me to talk!" speech bubble that opens Talk, with a small hop (off for reduce motion). On short phones penpen shrinks and stays round, so the button stays above the chat box. App only (polish.js).
- #89 (Brad's Claude, Nov 29, on Brad's "Guide A"): Settings is a clear list, in this order: Help and support, Trips, Choose your guide (was "penpen and voice"; who shows you around, and read replies out loud), Look. All start folded; penpen remembers which you opened. The More menu's Settings row says the same. App only (me.js Settings list, one line in more.js).
- #87 (Kate's Claude, Nov 29, 3:57 PM): phones get updates again. Since #68 the offline copy searched every saved version and the oldest won, so phones that had penpen before kept old files forever. Now a new version deletes the old copies. **Anyone touching sw.js:** keep the activate clean-up and the caches.open(V) lookups.
- #86 (Brad's Claude, Nov 29, on Brad's "Buddy A"): Travel buddies: tap a buddy (list or penguin huddle) to see their card with Call, Message, flight and phone; tap again to close. Your own row opens My profile. Viewers see the card without phone, flight, Call or Message (hidden on screen only; the server still sends them, a Kate item). App only (index.html, one line each in me.js and ui.js).
- #84 (Brad's Claude, Nov 29, on Brad's "Today A"): Itinerary Today view. A Today button right after Whole trip; during the trip the Itinerary opens on it. Stops that are over are greyed, the next says NEXT UP (or NOW), in the trip's time zone. Before the trip it says when the trip starts (with a button to day 1); after, that it's over. Tapping a stop still gives Directions, Ask penpen and Change this stop. App only (index.html Plan code, one line in me.js).
- #83 (Brad's Claude Code, Nov 29): Bookings show the right icon. A driver with "Airport pickups" in the notes gets 🚐, not ✈️; ✈️ only for airlines, flights or planes; ⛴️ needs "port" as its own word, or pier/seaport. App only (polish.js, 1 line).
- #80 (Kate's Claude, Nov 29, 3:48 PM): guide voices: 8 guides' hellos are recorded sound files (audio/guides/), so choosing a guide plays at once, even offline. Sunny Side and Mr. Frosty didn't record (Google's voice service refused) and still use the server.
- #79 (Kate's Claude, Nov 29, 3:48 PM): Edit expense's Date box can't run into Paid? on iPhone: penpen's own date box with the phone's picker on top; other two-box rows clip instead of spilling.
- #78 (Kate's Claude, Nov 29, 3:48 PM): no blue, teal or green guides, so none blend into the scenes or the penpen circle.
- #77: this file: guide voices claimed and done.
- #81 (Brad's Claude, Nov 29, on Brad's "Talk2 A"): Talk is tap once to start, tap again to stop, for Talk and Translate's Me / Them. A tap while penpen talks (the hello too) stops it and listens straight away. The mic stops by itself after 90 seconds if nobody taps. App only (talk.js, plus Translate wording in more.js and polish.js).
- #58 (Brad's Claude Code, Nov 29): Bookings: "📍 Map" is now "📍 Directions", and "🔎 Number" is now "🔎 Contact info" (its Google search looks for the phone and website). App only.
- #57 (Brad's Claude Code, Nov 29): the "Good morning" banner shows only on Home (and on Talk, which keeps it). Other pages start at their own title. App only.
- #55 (Brad's Claude Code, Nov 29): the bottom tab "Today" is now "Home", plus the back button and the Quick tour (which also now says Itinerary and Expenses). penpen's chat can still say "Today". App only.
- #76 (Kate's Claude, Nov 29, 3:25 PM): no boxes running into each other. On iPhone, date boxes fill exactly their space (the Date box no longer spills into Paid? on Edit expense; same for Add a stop and New trip); on small phones Group receipt isn't cut off and New trip's To date stays on the card. Checked every page and form with an overlap scanner. App only.
- #75: this file: #73 done, overlap fix claimed.
- #73 (Kate's Claude, Nov 29, 3:16 PM): Pull down to refresh, on every page. At the top of a page, pull down until it says "Let go to refresh"; the page reloads from the server, and the other pages reload next time you open them. Not on Talk, the map, games or pop-ups.
- #72: this file: #71 done, Pull down to refresh claimed.
- #59 (Brad's Claude Code, merged by Brad's Claude, Nov 29): Bookings > Add number: Save with nothing typed goes back to the buttons, a new Cancel button does too, and a too-short number says "That doesn't look like a phone number." App only.
- #71 (Kate's Claude, Nov 29, 3:09 PM): Check the numbers in plain words. "The math is right" on top with the checks folded away; Who pays whom as "Sam pays Alex ₱1,200" with "How we worked it out"; Worth a look and Recent changes rows open the expense (Edit, Delete); the page reloads after a fix. App only.
- Correction (Kate's Claude, Nov 29): #69's hand paste didn't reach the live server. penpen server (the 65LSdg web address) didn't have the #69 pieces until version 26 (2:55 PM); the paste most likely went into a "Brad & Kate Trip Tracker" copy, which isn't live. Before deploying, Kate's Claude compared every line of the live script with main + #64: the only differences were the missing #69 pieces, an unused older voice block and the private Sheet IDs, so nothing was lost. The live script now equals main + #64 apart from the IDs, so server/Code.gs in the repo is no longer behind; still check line by line before pasting a whole file.
- #64 (Kate's Claude, Nov 29, 2:58 PM): Expenses redesign. Latest expenses first; Total spent and Where it went small, side by side; Check the numbers and Group receipt right there; tap an expense for details, swipe left for Edit and Delete (Yes/No card, Change log, undo); who owes who off the page (Profile shows What you owe, the Group receipt has everyone). Server part live since version 25.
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
