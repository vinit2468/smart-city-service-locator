import { useEffect, useState, useRef } from "react";
import axios from "axios";
import AdminPanel from "./AdminPanel";
import {
  fetchNearbyServices,
  convertNearbyServices,
} from "./nearbyServices";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "./App.css";

/* ================================
   Map Controller
   Moves map to user's location
================================ */

function MapController({ selectedService }) {
  const map = useMap();

  useEffect(() => {
    if (selectedService) {
      const lat = Number(selectedService.latitude);
      const lon = Number(selectedService.longitude);

      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        map.flyTo([lat, lon], 16, {
          duration: 1.5,
        });
      }
    }
  }, [selectedService, map]);

  return null;
}

/* ================================
   Calculate Distance
   Haversine Formula
================================ */

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in KM

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/* ================================
   Format Distance
================================ */

function formatDistance(distance) {
  function getServiceStatus(openingHours) {
  if (!openingHours || openingHours === "Open 24 Hours") {
    return {
      isOpen: true,
      text: "Open Now",
    };
  }

  const match = openingHours.match(
    /(\d{1,2}):?(\d{2})?\s*(AM|PM)\s*-\s*(\d{1,2}):?(\d{2})?\s*(AM|PM)/i
  );

  if (!match) {
    return {
      isOpen: true,
      text: "Open",
    };
  }

  const now = new Date();

  const start = new Date();
  const end = new Date();

  let startHour = parseInt(match[1]);
  let startMinute = parseInt(match[2] || "0");

  let endHour = parseInt(match[4]);
  let endMinute = parseInt(match[5] || "0");

  if (match[3].toUpperCase() === "PM" && startHour !== 12) {
    startHour += 12;
  }

  if (match[3].toUpperCase() === "AM" && startHour === 12) {
    startHour = 0;
  }

  if (match[6].toUpperCase() === "PM" && endHour !== 12) {
    endHour += 12;
  }

  if (match[6].toUpperCase() === "AM" && endHour === 12) {
    endHour = 0;
  }

  start.setHours(startHour, startMinute, 0, 0);
  end.setHours(endHour, endMinute, 0, 0);

  const isOpen = now >= start && now <= end;

  return {
    isOpen,
    text: isOpen ? "Open Now" : "Closed",
  };
}
  if (distance < 1) {
    return `${Math.round(distance * 1000)} m`;
  }

  return `${distance.toFixed(2)} km`;
}
function getServiceStatus(openingHours) {
  if (!openingHours || openingHours === "Open 24 Hours") {
    return {
      isOpen: true,
      text: "Open Now",
    };
  }

  const match = openingHours.match(
    /(\d{1,2}):?(\d{2})?\s*(AM|PM)\s*-\s*(\d{1,2}):?(\d{2})?\s*(AM|PM)/i
  );

  if (!match) {
    return {
      isOpen: true,
      text: "Open",
    };
  }

  const now = new Date();

  const start = new Date();
  const end = new Date();

  let startHour = parseInt(match[1]);
  let startMinute = parseInt(match[2] || "0");

  let endHour = parseInt(match[4]);
  let endMinute = parseInt(match[5] || "0");

  if (match[3].toUpperCase() === "PM" && startHour !== 12) {
    startHour += 12;
  }

  if (match[3].toUpperCase() === "AM" && startHour === 12) {
    startHour = 0;
  }

  if (match[6].toUpperCase() === "PM" && endHour !== 12) {
    endHour += 12;
  }

  if (match[6].toUpperCase() === "AM" && endHour === 12) {
    endHour = 0;
  }

  start.setHours(startHour, startMinute, 0, 0);
  end.setHours(endHour, endMinute, 0, 0);

  const isOpen = now >= start && now <= end;

  return {
    isOpen,
    text: isOpen ? "Open Now" : "Closed",
  };
}

/* ================================
   Main App
================================ */
const getCategoryColor = (category) => {
  const colors = {
    "Hospital": "#dc2626",
    "Police Station": "#2563eb",
    "Fire Station": "#f97316",
    "Medical Store": "#16a34a",
    "ATM": "#7c3aed",
    "Petrol Pump": "#eab308",
    "Bus Stop": "#0891b2",
    "Parking": "#64748b",
    "Restaurant": "#db2777",
  };
      return colors[category] || "#6b7280";
};
function SearchAreaButton({ onSearchArea }) {
  const map = useMap();

  return (
    <button
      className="search-area-btn"
      onClick={() => {
        const bounds = map.getBounds();

        onSearchArea({
          south: bounds.getSouth(),
          north: bounds.getNorth(),
          west: bounds.getWest(),
          east: bounds.getEast(),
        });
      }}
    >
      🔎 Search This Area
    </button>
  );
}

function ServiceMarker({
  service,
  selectedService,
  setSelectedService,
}) {
  const map = useMap();
  const popupRef = useRef(null);

  useEffect(() => {
    if (
      selectedService?._id === service._id &&
      popupRef.current
    ) {
      popupRef.current.openOn(map);
    }
  }, [selectedService, service._id, map]);

  return (
    <CircleMarker
      center={[
        Number(service.latitude),
        Number(service.longitude),
      ]}
      radius={
        selectedService?._id === service._id ? 16 : 10
      }
      pathOptions={{
  color: getCategoryColor(service.category),
  fillColor: getCategoryColor(service.category),
  fillOpacity: 0.8,
}}
      eventHandlers={{
        click: () => setSelectedService(service),
      }}
    >
      <Popup ref={popupRef}>
  <div className="popup-content">
    <h3>{service.name}</h3>

    <p>
      <strong>📂 Category:</strong>{" "}
      {service.category}
    </p>

    <p>
      <strong>📍 Address:</strong>{" "}
      {service.address}
    </p>
    <div
  className={`service-status ${
    getServiceStatus(service.openingHours).isOpen
      ? "status-open"
      : "status-closed"
  }`}
>
  {getServiceStatus(service.openingHours).isOpen
    ? "🟢 Open Now"
    : "🔴 Closed"}
</div>

    <p>
      <strong>📞 Phone:</strong>{" "}
      {service.phone || "Not available"}
    </p>

    <p>
      <strong>🕐 Hours:</strong>{" "}
      {service.openingHours}
    </p>

    {service.distance !== null && (
      <p>
        <strong>📏 Distance:</strong>{" "}
        {formatDistance(service.distance)}
      </p>
    )}

    <button
      className="directions-btn"
      onClick={() => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${service.latitude},${service.longitude}`;
        window.open(url, "_blank");
      }}
    >
      🧭 Get Directions
    </button>
  </div>
</Popup>
    </CircleMarker>
  );
}
function App() {
  const [services, setServices] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);
const [userLocation, setUserLocation] = useState(null);
const [locationReady, setLocationReady] = useState(false);
const [selectedService, setSelectedService] = useState(null);
const mapSectionRef = useRef(null);
const [selectedServiceId, setSelectedServiceId] = useState(null);
const [locationSearch, setLocationSearch] = useState("");
const [locationSuggestions, setLocationSuggestions] = useState([]);
const [favorites, setFavorites] = useState(() => {
  const savedFavorites = localStorage.getItem("favoriteServices");
  return savedFavorites ? JSON.parse(savedFavorites) : [];
});
const emergencyCategories = [
  "Hospital",
  "Police Station",
  "Fire Station",
];
const handleEmergency = () => {
  if (!userLocation) {
    alert("Please click 'My Location' first.");
    return;
  }

  const nearestEmergency = servicesWithDistance
    .filter((service) =>
      emergencyCategories.includes(service.category)
    )
    .sort((a, b) => a.distance - b.distance)[0];

  if (!nearestEmergency) {
    alert("No emergency service found.");
    return;
  }

  setSelectedService(nearestEmergency);
  setSelectedServiceId(nearestEmergency._id);
};
useEffect(() => {
  localStorage.setItem(
    "favoriteServices",
    JSON.stringify(favorites)
  );
}, [favorites]);

const toggleFavorite = (service) => {
  setFavorites((currentFavorites) => {
    const alreadyFavorite = currentFavorites.some(
      (item) => item._id === service._id
    );

    if (alreadyFavorite) {
      return currentFavorites.filter(
        (item) => item._id !== service._id
      );
    }

    return [...currentFavorites, service];
  });
};
const handleSearchArea = async (bounds) => {
  try {
    console.log("Searching visible map area:", bounds);

    const response = await axios.get(
      "http://localhost:5000/api/nearby",
      {
        params: {
          south: bounds.south,
          north: bounds.north,
          west: bounds.west,
          east: bounds.east,
        },
      }
    );

    const nearbyServices = convertNearbyServices(
      response.data
    );

    setServices(nearbyServices);

    console.log(
      "Services found in map area:",
      nearbyServices
    );
  } catch (error) {
    console.error("Search area error:", error);
    alert("Unable to search this map area.");
  }
};

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [radius, setRadius] = useState(50);
 
  
  const popularLocations = [
    
  // 28 States
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",

  // 8 Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const getCategoryIcon = (category) => {
  const icons = {
    "Hospital": "🏥",
    "Police Station": "🚓",
    "Fire Station": "🚒",
    "Medical Store": "💊",
    "ATM": "🏧",
    "Petrol Pump": "⛽",
    "Bus Stop": "🚌",
    "Parking": "🅿️",
    "Restaurant": "🍴",
  };

  return icons[category] || "📍";
};




  const categories = [
    "All",
    "Hospital",
    "Police Station",
    "Fire Station",
    "Medical Store",
    "ATM",
    "Petrol Pump",
    "Bus Stop",
    "Parking",
    "Restaurant",
  ];
  

  /* ================================
     Get services from backend
  ================================= */

 useEffect(() => {
  setLoading(false);
}, []);
  useEffect(() => {
  getUserLocation();
}, []);

  /* ================================
     Get user's location
  ================================= */
 const searchLocation = async (selectedLocation = locationSearch) => {
if (!selectedLocation.trim()) {
    alert("Please enter a city or place.");
    return;
  }

  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
         q: selectedLocation,
          format: "json",
          limit: 1,
          countrycodes: "in",
        },
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.data.length) {
      alert("Location not found. Try another city or place.");
      return;
    }

    const latitude = Number(response.data[0].lat);
    const longitude = Number(response.data[0].lon);

    setUserLocation([latitude, longitude]);

    console.log(
      "Location searched:",
      selectedLocation,
      latitude,
      longitude
    );

    fetchNearbyServices(latitude, longitude, radius)
      .then((data) => {
        const nearbyServices = convertNearbyServices(data);

        console.log(
          "Services for searched location:",
          nearbyServices
        );

        setServices(nearbyServices);
        setSelectedService(null);
setSelectedServiceId(null);
      })
      .catch((error) => {
        console.error(
          "Searched location services error:",
          error
        );
      });
  } catch (error) {
    console.error("Location search error:", error);
    alert("Unable to search this location.");
  }
};

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setUserLocation([latitude, longitude]);
        setLocationReady(true);

console.log("Fetching nearby services...", latitude, longitude);



fetchNearbyServices(latitude, longitude, radius)
  .then((data) => {
    const nearbyServices = convertNearbyServices(data);

    console.log("Converted nearby services:", nearbyServices);

    setServices(nearbyServices);
  })
  .catch((error) => {
    console.error("Nearby services error:", error);
  });

setLocationLoading(false);
      },
      (error) => {
        console.error("Location error:", error);

        setLocationLoading(false);

        if (error.code === 1) {
          alert(
            "Location permission was denied. Please allow location access in your browser."
          );
        } else if (error.code === 2) {
          alert("Your location could not be determined.");
        } else {
          alert("Unable to get your location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0,
      }
    );
  };
  
  /* ================================
     Add distance to services
  ================================= */
  const totalServices = services.length;

const hospitalCount = services.filter(
  (service) => service.category === "Hospital"
).length;

const policeCount = services.filter(
  (service) => service.category === "Police Station"
).length;

const fireCount = services.filter(
  (service) => service.category === "Fire Station"
).length;

const savedCount = favorites.length;
const categoryCounts = categories
  .filter((item) => item !== "All")
  .map((item) => ({
    category: item,
    count: services.filter(
      (service) => service.category === item
    ).length,
  }));

  const servicesWithDistance = services.map((service) => {
  if (!userLocation) {
    return {
      ...service,
      distance: null,
    };
  }

  const distance = calculateDistance(
    userLocation[0],
    userLocation[1],
    Number(service.latitude),
    Number(service.longitude)
  );

  return {
    ...service,
    distance,
  };
});



  /* ================================
     Filter services
  ================================= */

  const filteredServices = servicesWithDistance
    .filter((service) => {
      const serviceName = service.name?.toLowerCase() || "";
      const serviceAddress = service.address?.toLowerCase() || "";

      const matchesSearch =
        serviceName.includes(search.toLowerCase()) ||
        serviceAddress.includes(search.toLowerCase());

      const matchesCategory =
  category === "All" ||
  (category === "Saved"
    ? favorites.some((item) => item._id === service._id)
    : service.category === category);

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (a.distance === null || b.distance === null) {
        return 0;
      }
    
      return a.distance - b.distance;
    });
    /* ================================
   Emergency Services
================================= */

const emergencyServices = emergencyCategories.map((emergencyCategory) => {
  const matchingServices = servicesWithDistance
    .filter((service) => service.category === emergencyCategory)
    .sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });

  return {
    category: emergencyCategory,
    service: matchingServices[0] || null,
  };
});

  /* ================================
     Render
  ================================= */

  return (
    <div className="app">

      {/* ================================
          Header
      ================================= */}

      <header className="header">
        <button
  className="admin-btn"
  onClick={() => setShowAdmin(true)}
>
  ⚙️ Admin
</button>
        <button
  className="emergency-btn"
  onClick={handleEmergency}
>
  🚨 Emergency
</button>

        <div>
          <h1>Smart City Service Locator</h1>

          <p>Find important services near you</p>
        </div>

        <button
          className="location-btn"
          onClick={getUserLocation}
          disabled={locationLoading}
        >
          {locationLoading
            ? "📍 Getting Location..."
            : "📍 My Location"}
        </button>

      </header>
      
{showAdmin ? (
  <AdminPanel onBack={() => setShowAdmin(false)} />
) : (
      <main className="main-content">
      <div className="stats-dashboard">
<div
  className="stat-card"
  onClick={() => setCategory("All")}
>
    <span className="stat-icon">🏢</span>
    <div>
      <h3>{totalServices}</h3>
      <p>Total Services</p>
    </div>
  </div>
  <div className="location-search">
  <input
    type="text"
    placeholder="Search city or place (e.g. Pune, Goa, Jaipur)"
    value={locationSearch}
   onChange={(e) => {
  const value = e.target.value;

  setLocationSearch(value);

  if (!value.trim()) {
    setLocationSuggestions([]);
    return;
  }

  const matches = popularLocations.filter((location) =>
    location.toLowerCase().includes(value.toLowerCase())
  );

  setLocationSuggestions(matches.slice(0, 8));
}}
  />
  {locationSuggestions.length > 0 && (
  <div className="location-suggestions">
    {locationSuggestions.map((location) => (
      <div
        key={location}
        className="location-suggestion"
       onClick={() => {
  setLocationSearch(location);
  setLocationSuggestions([]);
  searchLocation(location);
}}
      >
        📍 {location}
      </div>
    ))}
  </div>
)}

  <button onClick={searchLocation}>
  🔎 Search Location
</button>
</div>
   <div className="radius-filter">
  <label htmlFor="radius-select">
    📍 Search Radius:
  </label>

 <div className="radius-filter">
  <label htmlFor="radius-select">📍 Search Radius:</label>

  <select
    id="radius-select"
    value={radius}
    onChange={(e) => setRadius(Number(e.target.value))}
  >
    <option value={5}>0–5 km</option>
    <option value={10}>0–10 km</option>
    <option value={20}>0–20 km</option>
    <option value={30}>0–30 km</option>
    <option value={50}>0–50 km</option>
  </select>

  <span className="radius-info">
    Showing nearest services first
  </span>
</div>

  <span className="radius-info">
    Showing nearest services first
  </span>
</div>

  <div
  className="stat-card"
  onClick={() => {
  setCategory("Hospital");

  const hospital = servicesWithDistance.find(
    (service) => service.category === "Hospital"
  );

  if (hospital) {
    setSelectedService(hospital);
    setSelectedServiceId(hospital._id);
  }
}}
>
    <span className="stat-icon">🏥</span>
    <div>
      <h3>{hospitalCount}</h3>
      <p>Hospitals</p>
    </div>
  </div>


<div
  className="stat-card"
 onClick={() => {
  setCategory("Police Station");

  const police = servicesWithDistance.find(
    (service) => service.category === "Police Station"
  );

  if (police) {
    setSelectedService(police);
    setSelectedServiceId(police._id);
  }
}}
>
    <span className="stat-icon">🚓</span>
    <div>
      <h3>{policeCount}</h3>
      <p>Police Stations</p>
    </div>
  </div>

 <div
  className="stat-card"
onClick={() => {
  setCategory("Fire Station");

  const fireStation = servicesWithDistance.find(
    (service) => service.category === "Fire Station"
  );

  if (fireStation) {
    setSelectedService(fireStation);
    setSelectedServiceId(fireStation._id);
  }
}}
>
    <span className="stat-icon">🚒</span>
    <div>
      <h3>{fireCount}</h3>
      <p>Fire Stations</p>
    </div>
  </div>
<div
  className="stat-card"
  onClick={() => {
  setCategory("Saved");

  const savedService = servicesWithDistance.find(
    (service) =>
      favorites.some((item) => item._id === service._id)
  );

  if (savedService) {
    setSelectedService(savedService);
    setSelectedServiceId(savedService._id);
  }
}}
>
    <span className="stat-icon">⭐</span>
    <div>
      <h3>{savedCount}</h3>
      <p>Saved Services</p>
    </div>
  </div>
</div>
      
        
        {/* ================================
    Saved Services
================================= */}

<div className="saved-services-header">
  <h2>⭐ Saved Services</h2>
  <span>{favorites.length} saved</span>
</div>
{favorites.length > 0 && (
  <div className="saved-services-list">
    {favorites.map((service) => (
      <div
  className={`saved-service-item ${
    selectedServiceId === service._id ? "selected" : ""
  }`}
  key={service._id}
  onClick={() => {
    setSelectedService(service);
    setSelectedServiceId(service._id);
  }}
>
        <div>
      
         <h3>
  {getCategoryIcon(service.category)} {service.name}
</h3>

<p>
  <strong>Category:</strong>{" "}
  {service.category}
</p>
          <span>📍 {service.address}</span>
        </div>

        <button
          className="saved-view-btn"
          onClick={() => {
            setSelectedService(service);
            setSelectedServiceId(service._id);
          }}
        >
          📍 View
        </button>
      </div>
    ))}
  </div>
)}
  <div className="category-stats">
  <h2>📊 Services by Category</h2>

  <div className="category-stats-grid">
    {categoryCounts.map((item) => (
      <div className="category-stat-item" key={item.category}>
        <span>
          {getCategoryIcon(item.category)} {item.category}
        </span>

        <strong>{item.count}</strong>
      </div>
    ))}
  </div>
</div>
        {/* ================================
    Emergency Services
================================= */}

<div className="emergency-card">
  <div className="emergency-header">
    <h2>🚨 Emergency Services</h2>
    <p>Quickly find the nearest emergency service</p>
  </div>

  <div className="emergency-list">
    {emergencyServices.map((item) => (
      <div className="emergency-item" key={item.category}>
        <div>
          <h3>
            {item.category === "Hospital" && "🏥 "}
            {item.category === "Police Station" && "🚓 "}
            {item.category === "Fire Station" && "🚒 "}
            {item.category}
          </h3>

          {item.service ? (
            <>
              <p>{item.service.name}</p>

              {item.service.distance !== null && (
                <span>
                  📏 {formatDistance(item.service.distance)}
                </span>
              )}
            </>
          ) : (
            <p>No service available</p>
          )}
        </div>

        {item.service && (
          <button
            className="emergency-map-btn"
            onClick={() => {
              setSelectedService(item.service);
              setSelectedServiceId(item.service._id);
            }}
          >
            📍 View
          </button>
        )}
      </div>
    ))}
  </div>
</div>

        {/* ================================
            Search & Filters
        ================================= */}

        <div className="search-card">

          <div className="search-box">

            🔍

            <input
              type="text"
              placeholder="Search services or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <div className="category-container">

            {categories.map((item) => (

              <button
                key={item}
                className={`category-btn ${
                  category === item ? "active" : ""
                }`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>

            ))}

          </div>

        </div>

        {/* ================================
            Service Information
        ================================= */}

        <div className="info-card">

          <h2>Nearby City Services</h2>

          {loading ? (
            <p>Loading services...</p>
          ) : (
            <>
              <p>
                {filteredServices.length} service
                {filteredServices.length !== 1 ? "s" : ""} found
              </p>

              {userLocation && filteredServices.length > 0 && (
                <p className="location-info">
                  📍 Services are sorted by distance from your location
                </p>
              )}
            </>
          )}

        </div>

        {/* ================================
            Service List
        ================================= */}

        {filteredServices.length > 0 && (

          <div className="service-list">

            {filteredServices.map((service) => (

  <div
  className={`service-card ${
    selectedServiceId === service._id ? "selected" : ""
  }`}
  key={service._id}
 onClick={() => {
  setSelectedService(service);
  setSelectedServiceId(service._id);

  setTimeout(() => {
    mapSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, 100);
}}
>
                <div>

                  <h3>{service.name}</h3>

                  <p>
                    <strong>Category:</strong>{" "}
                    {service.category}
                  </p>

                  <p>
                    📍 {service.address}
                  </p>

                </div>

                <div className="distance">

                  📏{" "}
                  {formatDistance(service.distance)}

                </div>
                <button
  className={`favorite-btn ${
    favorites.some((item) => item._id === service._id)
      ? "favorite-active"
      : ""
  }`}
  onClick={(e) => {
    e.stopPropagation();
    toggleFavorite(service);
  }}
>
  {favorites.some((item) => item._id === service._id)
    ? "★ Saved"
    : "☆ Save"}
</button>
                <button
  className="view-map-btn"
  onClick={(e) => {
  e.stopPropagation();
  setSelectedService(service);
  setSelectedServiceId(service._id);

  setTimeout(() => {
    mapSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, 100);
}}
>
  📍 View on Map
</button>
{service.phone && (
  <a
    className="call-btn"
    href={`tel:${service.phone}`}
    onClick={(e) => e.stopPropagation()}
  >
    📞 Call Now
  </a>
)}

              </div>

            ))}

          </div>

        )}

        {/* ================================
            Map
        ================================= */}

        <div className="map-container" ref={mapSectionRef}>
          <div className="map-legend">
  <h3>Map Legend</h3>

  <div>
    <span className="legend-dot hospital"></span>
    Hospital
  </div>

  <div>
    <span className="legend-dot police"></span>
    Police Station
  </div>

  <div>
    <span className="legend-dot fire"></span>
    Fire Station
  </div>

  <div>
    <span className="legend-dot medical"></span>
    Medical Store
  </div>

  <div>
    <span className="legend-dot other"></span>
    Other Services
  </div>
</div>  

          <MapContainer
            center={[19.2437, 73.1355]}
            zoom={13}
            scrollWheelZoom={true}
            className="map"
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Move map to user's location */}

           <MapController
  selectedService={selectedService}
/>
<SearchAreaButton onSearchArea={handleSearchArea} />
{filteredServices.map((service) => (
  <ServiceMarker
    key={service._id}
    service={service}
    selectedService={selectedService}
    setSelectedService={setSelectedService}
  />
))}

            

            {/* ================================
                User Location
            ================================= */}

            {userLocation && (

              <CircleMarker
                center={userLocation}
                radius={12}
              >

                <Popup>

                  <strong>
                    📍 You are here
                  </strong>

                </Popup>

              </CircleMarker>

            )}

          </MapContainer>

        </div>

      </main>
      )}
      <button
  className="go-top-btn"
  onClick={() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }}
>
  ⬆️
</button>
<button
  className="scroll-bottom-btn"
  onClick={() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  }}
  title="Go to Bottom"
>
  ↓
</button>

    </div>
  );
}

export default App; 
