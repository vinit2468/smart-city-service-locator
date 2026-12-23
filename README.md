# Smart City Service Locator

A location-based web application that helps users discover nearby essential city services through an interactive map.

## Project Overview

Smart City Service Locator allows users to find nearby services such as hospitals, pharmacies, police stations, fire stations, restaurants, ATMs, bus stops, parking areas and petrol pumps, depending on available location data.

Users can search using their current GPS location or search for a place manually. They can also explore services within the currently visible map area.

## Features

- GPS-based location detection
- Search for cities and places
- Interactive map using Leaflet
- Nearby service discovery
- Search services within the visible map area
- Service markers and available location details
- Responsive web interface
- Installable Progressive Web App (PWA) support

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- React Leaflet
- Axios

**Backend**
- Node.js
- Express.js
- Axios

**Maps and Location Services**
- OpenStreetMap
- Nominatim
- Geoapify Places API

**Database**
- MongoDB Atlas (configured in the project)

**PWA**
- vite-plugin-pwa
- Workbox

## Project Structure

```text
Smart-City-Service-Locator/
├── client/
│   ├── public/
│   ├── src/
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Smart-City-Service-Locator
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the server folder:

```env
GEOAPIFY_API_KEY=YOUR_GEOAPIFY_API_KEY
```

Add any other environment variables required by your backend configuration. Never publish real API keys or database credentials.

### 5. Start the backend

```bash
cd server
node server.js
```

### 6. Start the frontend

In another terminal:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser.

## How It Works

1. The user opens the web application.
2. The user allows GPS access or searches for a location.
3. The frontend sends location information to the backend.
4. The backend requests nearby places from Geoapify.
5. The backend returns service information to the frontend.
6. The application displays the available services on the interactive map.

## Future Enhancements

- Route navigation and estimated travel time
- Advanced category and distance filters
- Favourite locations
- Verified service information
- Improved offline support

## Project Purpose

This project demonstrates the use of location-based services, frontend and backend development, map integration and third-party APIs to solve a practical urban service discovery problem.

**Developed as an MCA academic project.**


## Screenshots

### Desktop View
![Desktop Screenshot](client/public/desktop-screenshot.png)

### Mobile View
![Mobile Screenshot](client/public/mobile-screenshot.png)

## Technologies Used

- React.js
- Vite
- Node.js
- Express.js
- MongoDB
- Leaflet
- OpenStreetMap
- Geoapify API
- Progressive Web App (PWA)
