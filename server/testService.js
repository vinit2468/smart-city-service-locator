const axios = require("axios");

const service = {
  name: "City General Hospital",
  category: "Hospital",
  description: "General hospital providing emergency and medical services",
  address: "Kalyan, Maharashtra, India",
  latitude: 19.2437,
  longitude: 73.1355,
  phone: "9876543210",
  openingHours: "Open 24 Hours",
};

axios
  .post("http://localhost:5000/api/services", service)
  .then((response) => {
    console.log("Service added successfully:");
    console.log(response.data);
  })
  .catch((error) => {
    console.error("Error:", error.response?.data || error.message);
  });