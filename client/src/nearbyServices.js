
import axios from "axios";

export async function fetchNearbyServices(latitude, longitude, radiusKm = 5) {
  const response = await axios.get(
    "http://localhost:5000/api/nearby",
    {
      params: {
        latitude,
        longitude,
        radius: radiusKm,
      },
    }
  );

  return response.data;
}

export function convertNearbyServices(elements) {
  if (!Array.isArray(elements)) return [];

  return elements
    .map((element) => {
      const lat = Number(element.latitude ?? element.lat);
      const lon = Number(element.longitude ?? element.lon);

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return null;
      }

      return {
        ...element,
        _id: element._id,
        name: element.name || "Unnamed Service",
        category: element.category || "Other",
        description: element.description || "Data from Geoapify",
        address: element.address || "Address not available",
        latitude: lat,
        longitude: lon,
        lat,
        lon,
        source: "Geoapify",
      };
    })
    .filter(Boolean);
}
