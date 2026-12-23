# Myra trip planner

A clickable prototype of an AI trip planner that builds a weekend in Rishikesh within a budget.

This is a student design concept. It is not affiliated with or endorsed by MakeMyTrip, whose name, logo and images belong to their owners. The Myntra offer on the review page is part of the concept, not a real one.

## Try it

1. Click **To** and type "Rishikesh", or click **Plan your trip with Myra**.
2. Answer Myra's questions, or describe the trip in your own words.
3. Choose **Show complete itinerary** at any point. Myra says what she will assume.
4. Compare plans, swap any booking, answer more questions, or ask Myra to "make it cheaper" or "make it 4 days".
5. Click a stop, such as **Haridwar station**, to see traveller notes and other ways to get to the next stop. Open a bus or rental to see its page, then choose **Add to itinerary**. Cabs show the "nothing found" state.
6. Choose **Review and book** to see each day, swap parts of the trip or compare plans.

## What is simulated

- Prices, times, ratings and replies are sample data. Replies follow simple rules in `app.js`, with no AI model behind them.
- Place notes, bus and rental services, ratings and fares are made up. They are not real Google reviews. The Call button shows a call but never places one.
- Sign-in is a demo step and asks for no details.
- Nothing can be booked or paid for.
- Your last itinerary is saved only in your own browser.
- Photos you add stay in your browser and are not uploaded.
- The map is a sketch, not to scale. The satellite view is drawn too.

## Run it

It is plain HTML, CSS and JavaScript with no build step. Open `index.html` in a browser.
