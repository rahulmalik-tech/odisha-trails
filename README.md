# Odisha Trails
An independent student portfolio project. Built using HTML5, CSS3 and vanilla JavaScript—no framework, paid API, database, or server is required.

## Run on a Windows laptop
1. Extract the ZIP.
2. Open its folder in VS Code.
3. Open a terminal in that folder and run `py -m http.server 8000` (or `python -m http.server 8000`).
4. Open http://localhost:8000 in your browser. A local HTTP server makes the image-credit file load correctly.
5. Edit `index.html`, `style.css`, `data.js`, or `app.js` to customize.

## Project structure
- index.html — semantic page layout and controls
- style.css — responsive design, cards, desktop and mobile breakpoints, print styles
- data.js — curated destination catalogue covering the 30 Odisha districts, festival calendar and origin cities
- app.js — dynamic rendering, search/filtering, detail dialog, calculator, CSV export
- assets/ — local Creative Commons/public-domain photos and attribution metadata (`credits.json`)

## Calculator logic
- Total kilometers = one-way distance × 2 for a return trip, × 1 for one way.
- Vehicles = ceil(travellers ÷ capacity); 2 per bike and 4 per car.
- Fuel = total km ÷ vehicle mileage × price per liter × vehicles.
- Rental and toll/parking are across the number of vehicles.
- Hotel = room rate × rooms × (days − 1).
- Meals = travellers × days × daily meal budget.
- Activities = travellers × activity budget; local expenses are group totals.
- Add contingency as a percentage of subtotal; per-person amount is total ÷ travellers.
- Example: 2-day Bhubaneswar–Puri round trip (120 km), two travellers, default assumptions: bike ₹3,993, car ₹4,774. Neither is a live quote.

## Interview discussion
Explain how the data is represented as arrays of objects, filtered through search, rendered dynamically, and passed to a reusable budget model. Demonstrate selecting a destination, comparing modes, changing travellers/mileage, and exporting budget data. Explain that you reviewed and customized the generated project, rather than claiming to have authored every line yourself. A useful future upgrade would be integration with a route-distance service and a verified festival dates API.

## Data and credits
The site is a curated guide, not an exhaustive directory or official Odisha Tourism service. Geographic distances, fuel costs, activities, and dates are approximate and editable. The site links to the official Odisha Tourism destination and festival pages. Images are from Wikimedia Commons under the specific licenses in assets/credits.json; preserve credit and license notices when redistributing.
