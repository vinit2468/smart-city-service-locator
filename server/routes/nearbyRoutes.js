
const express = require("express");
const axios = require("axios");

const router = express.Router();

const GEOAPIFY_URL = "https://api.geoapify.com/v2/places";

const categoryMap = {
  healthcare: "Hospital",
  "healthcare.hospital": "Hospital",
  "healthcare.pharmacy": "Medical Store",
  "service.police": "Police Station",
  "service.fire_station": "Fire Station",
  "catering.restaurant": "Restaurant",
  "service.financial.atm": "ATM",
  "public_transport.bus": "Bus Stop",
  parking: "Parking",
  "service.vehicle.fuel": "Petrol Pump",
};

router.get("/", async (req, res) => {
  try {
    console.log("Fetching services from Geoapify...");

    const {
      latitude,
      longitude,
      radius = 5,
      south,
      north,
      west,
      east,
    } = req.query;

    const apiKey = process.env.GEOAPIFY_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        message: "Geoapify API key is missing in server .env",
      });
    }

    // Check whether the request contains map boundaries.
    const boundsValues = [south, north, west, east];
    const hasBounds = boundsValues.every(
      (value) => value !== undefined && value !== ""
    );

   let filter;
let bias;

    if (hasBounds) {
      const s = Number(south);
      const n = Number(north);
      const w = Number(west);
      const e = Number(east);

      if (
        ![s, n, w, e].every(Number.isFinite) ||
        s < -90 || n > 90 ||
        w < -180 || e > 180 ||
        s >= n || w >= e
      ) {
        return res.status(400).json({
          message: "Invalid map boundaries",
        });
      }

      // Search inside the currently visible map area.
      filter = `rect:${w},${s},${e},${n}`;
      console.log("Searching visible map area:", filter);
    } else {
      const lat = Number(latitude);
      const lon = Number(longitude);
      const radiusKm = Math.min(
        Math.max(Number(radius) || 5, 1),
        50
      );

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        lat < -90 || lat > 90 ||
        lon < -180 || lon > 180
      ) {
        return res.status(400).json({
          message: "Valid latitude and longitude are required",
        });
      }

      // Normal nearby search around the user's location.
      filter = `circle:${lon},${lat},${radiusKm * 1000}`;
bias = `proximity:${lon},${lat}`;
      console.log("Searching nearby radius:", filter);
    }

    const categories = Object.keys(categoryMap).join(",");

    const response = await axios.get(GEOAPIFY_URL, {
  params: {
    categories,
    filter,
    bias,
    limit: 500,
    apiKey,
  },
  timeout: 30000,
});

    const features = response.data.features || [];

    const services = features
      .map((feature) => {
        const p = feature.properties || {};

        const foundCategory = (p.categories || []).find(
          (category) => categoryMap[category]
        );

        return {
          _id:
            p.place_id ||
            `geoapify-${p.datasource?.raw?.osm_id || Math.random()}`,
          name: p.name || "Unnamed Service",
          category: categoryMap[foundCategory] || "Other",
          description: "Data from Geoapify",
          address:
            p.formatted ||
            p.address_line1 ||
            p.address_line2 ||
            "Address not available",
          latitude: Number(p.lat),
          longitude: Number(p.lon),
          lat: Number(p.lat),
          lon: Number(p.lon),
          phone: p.datasource?.raw?.phone || "",
          openingHours:
            p.datasource?.raw?.opening_hours || "Not available",
          source: "Geoapify",
        };
      })
      .filter(
        (service) =>
          Number.isFinite(service.latitude) &&
          Number.isFinite(service.longitude)
      );

    console.log("Geoapify services found:", services.length);

    return res.json(services);
  } catch (error) {
    console.error(
      "Geoapify error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      message: "Failed to fetch nearby services",
      error: error.response?.data?.message || error.message,
    });
  }
});

module.exports = router;
