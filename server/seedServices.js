const axios = require("axios");

const services = [
  {
    name: "City General Hospital",
    category: "Hospital",
    description: "General hospital providing emergency and medical services",
    address: "Kalyan, Maharashtra, India",
    latitude: 19.2437,
    longitude: 73.1355,
    phone: "9876543210",
    openingHours: "Open 24 Hours",
  },

  {
    name: "Kalyan Police Station",
    category: "Police Station",
    description: "Police station providing law and emergency services",
    address: "Kalyan West, Maharashtra, India",
    latitude: 19.2431,
    longitude: 73.1298,
    phone: "100",
    openingHours: "Open 24 Hours",
  },

  {
    name: "Kalyan Fire Station",
    category: "Fire Station",
    description: "Fire and emergency rescue services",
    address: "Kalyan East, Maharashtra, India",
    latitude: 19.2365,
    longitude: 73.1348,
    phone: "101",
    openingHours: "Open 24 Hours",
  },

  {
    name: "Apollo Medical Store",
    category: "Medical Store",
    description: "Pharmacy and medical products",
    address: "Kalyan West, Maharashtra, India",
    latitude: 19.2472,
    longitude: 73.1291,
    phone: "9876501234",
    openingHours: "8:00 AM - 11:00 PM",
  },

  {
    name: "SBI ATM",
    category: "ATM",
    description: "24-hour ATM service",
    address: "Kalyan Station Road, Maharashtra, India",
    latitude: 19.235,
    longitude: 73.1302,
    phone: "",
    openingHours: "Open 24 Hours",
  },

  {
    name: "HP Petrol Pump",
    category: "Petrol Pump",
    description: "Petrol and diesel fuel station",
    address: "Kalyan-Shil Road, Maharashtra, India",
    latitude: 19.2515,
    longitude: 73.145,
    phone: "9876512345",
    openingHours: "Open 24 Hours",
  },

  {
    name: "Kalyan Bus Stop",
    category: "Bus Stop",
    description: "Local and city bus services",
    address: "Kalyan West, Maharashtra, India",
    latitude: 19.242,
    longitude: 73.1285,
    phone: "",
    openingHours: "5:00 AM - 11:00 PM",
  },

  {
    name: "City Parking",
    category: "Parking",
    description: "Public parking facility",
    address: "Kalyan Station Area, Maharashtra, India",
    latitude: 19.2358,
    longitude: 73.129,
    phone: "",
    openingHours: "Open 24 Hours",
  },

  {
    name: "Food Plaza",
    category: "Restaurant",
    description: "Multi-cuisine restaurant",
    address: "Kalyan West, Maharashtra, India",
    latitude: 19.246,
    longitude: 73.132,
    phone: "9876547890",
    openingHours: "10:00 AM - 11:00 PM",
  },
];

const addServices = async () => {
  try {
    for (const service of services) {
      const response = await axios.post(
        "http://localhost:5000/api/services",
        service
      );

      console.log(`Added: ${response.data.name}`);
    }

    console.log("\nAll services added successfully!");
  } catch (error) {
    console.error(
      "Error:",
      error.response?.data || error.message
    );
  }
};

addServices();