# Aabpara Public Services Web GIS
Assignment 3 (Theory). Frahil Izza, No. 19
Study area: Aabpara Market, G-6, Islamabad
Feature: Government offices and public service centres (20 sample points)

Stack: PostgreSQL + PostGIS, Node.js + Express, Leaflet, HTML/CSS/JS

## Folder structure
```
aabpara-webgis/
├── package.json
├── .env.example      -> copy to .env and put your DB password
├── server.js         -> Express API (reads from PostGIS)
├── db/
│   ├── schema.sql    -> table + 20 points + spatial index
│   └── setup.js      -> creates DB and loads schema.sql
└── public/
    ├── index.html
    ├── style.css
    └── app.js        -> Leaflet map
```

## Requirements
- Node.js 18+
- PostgreSQL with the PostGIS extension installed
  (Windows: during PostgreSQL install, open Stack Builder → Spatial Extensions → PostGIS)

## Run it (4 steps)
1. Open a terminal in this folder and install packages:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and set `PGPASSWORD` to your postgres password.
3. Create the database and load the 20 points:
   ```
   npm run db:setup
   ```
   You should see: `Loaded 20 points into gov_offices`.
   (Alternative: create a database `aabpara_webgis` in pgAdmin, open Query Tool, paste `db/schema.sql`, run.)
4. Start the server:
   ```
   npm start
   ```
   Open http://localhost:3000

## API endpoints
| Endpoint | Description |
|---|---|
| `GET /api/offices` | All offices as GeoJSON |
| `GET /api/offices?category=Revenue&search=tax` | Filter by category and/or keyword |
| `GET /api/offices/:id` | One office |
| `GET /api/categories` | Categories with counts |
| `GET /api/nearby?lat=33.707&lng=73.082&radius=300` | Offices within radius (metres), uses PostGIS `ST_DWithin` and `ST_Distance` |

## Map features
- 20 offices shown as colour-coded points by category
- Pop-ups with name, category, address, timings, phone, services
- Hover tooltips, sidebar list (click to zoom), keyword search, category filter
- Zoom, scale bar, home/reset button, legend
- Basemap switcher: street, light, satellite
- Click anywhere on the map to list offices within 300 m (spatial query)

Note: attribute values and coordinates are sample (dummy) data for demonstration.

## Troubleshooting
- `password authentication failed` → wrong password in `.env`
- `extension "postgis" is not available` → install PostGIS for your PostgreSQL version
- `EADDRINUSE` → change `PORT` in `.env` to 3001
