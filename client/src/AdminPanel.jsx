import { useEffect, useState } from "react";

function AdminPanel({ onBack }) {
    const [services, setServices] = useState([]);
    const [editingService, setEditingService] = useState(null);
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
const medicalStoreCount = services.filter(
  (service) => service.category === "Medical Store"
).length;

const atmCount = services.filter(
  (service) => service.category === "ATM"
).length;

const petrolPumpCount = services.filter(
  (service) => service.category === "Petrol Pump"
).length;

const busStopCount = services.filter(
  (service) => service.category === "Bus Stop"
).length;

const parkingCount = services.filter(
  (service) => service.category === "Parking"
).length;

const restaurantCount = services.filter(
  (service) => service.category === "Restaurant"
).length;
  const [formData, setFormData] = useState({
    
    name: "",
    category: "Hospital",
    description: "",
    address: "",
    latitude: "",
    longitude: "",
    phone: "",
    openingHours: "Open 24 Hours",
  });
  useEffect(() => {
  fetch("http://localhost:5000/api/services")
    .then((response) => response.json())
    .then((data) => {
  setServices(data);
  console.log("Services:", data);
})
    .catch((error) => {
      console.error("Error loading services:", error);
    });
}, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
   const response = await fetch(
  editingService
    ? `http://localhost:5000/api/services/${editingService._id}`
    : "http://localhost:5000/api/services",
  {
    method: editingService ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude),
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to add service");
    }

    alert(
  editingService
    ? "Service updated successfully!"
    : "Service added successfully!"
);

const updatedServices = await fetch(
  "http://localhost:5000/api/services"
);

const updatedData = await updatedServices.json();

setServices(updatedData);
setEditingService(null);

    setFormData({
      name: "",
      category: "Hospital",
      description: "",
      address: "",
      latitude: "",
      longitude: "",
      phone: "",
      openingHours: "Open 24 Hours",
    });
  } catch (error) {
    console.error(error);
    alert("Failed to add service.");
  }
};

  return (
    <div className="admin-panel">
      <button
        className="admin-back-btn"
        onClick={onBack}
      >
        ← Back to Dashboard
      </button>

      <h1>⚙️ Admin Panel</h1>
      <p>Add and manage Smart City Services</p>
      <div className="admin-stats">
        <div className="admin-stat-card">
  <span>💊</span>
  <div>
    <h3>{medicalStoreCount}</h3>
    <p>Medical Stores</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🏧</span>
  <div>
    <h3>{atmCount}</h3>
    <p>ATMs</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>⛽</span>
  <div>
    <h3>{petrolPumpCount}</h3>
    <p>Petrol Pumps</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🚌</span>
  <div>
    <h3>{busStopCount}</h3>
    <p>Bus Stops</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🅿️</span>
  <div>
    <h3>{parkingCount}</h3>
    <p>Parking</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🍴</span>
  <div>
    <h3>{restaurantCount}</h3>
    <p>Restaurants</p>
  </div>
</div>
  <div className="admin-stat-card">
    <span>📊</span>
    <div>
      <h3>{totalServices}</h3>
      <p>Total Services</p>
    </div>
  </div>
</div>
<div className="admin-stat-card">
  <span>🏥</span>
  <div>
    <h3>{hospitalCount}</h3>
    <p>Hospitals</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🚓</span>
  <div>
    <h3>{policeCount}</h3>
    <p>Police Stations</p>
  </div>
</div>

<div className="admin-stat-card">
  <span>🚒</span>
  <div>
    <h3>{fireCount}</h3>
    <p>Fire Stations</p>
  </div>
</div>
      <div className="admin-services-list">
  <h2>📋 Manage Services</h2>

  <p>Total Services: {services.length}</p>
 <div className="admin-service-items">
  {services.length === 0 ? (
    <p>No services found.</p>
  ) : (
    services.map((service) => (
    <div className="admin-service-item" key={service._id}>
      <h3>{service.name}</h3>
      <p>📂 {service.category}</p>
      <p>📍 {service.address}</p>
      <button
  className="edit-service-btn"
  onClick={() => {
    setEditingService(service);
    setFormData({
      name: service.name,
      category: service.category,
      description: service.description || "",
      address: service.address,
      latitude: service.latitude,
      longitude: service.longitude,
      phone: service.phone || "",
      openingHours: service.openingHours || "Open 24 Hours",
    });
  }}
>
  ✏️ Edit
</button>
<button
  className="delete-service-btn"
 onClick={async () => {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${service.name}"?`
  );

  if (!confirmDelete) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/services/${service._id}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete service");
    }

    alert("Service deleted successfully!");

    setServices(
      services.filter((item) => item._id !== service._id)
    );
  } catch (error) {
    console.error(error);
    alert("Failed to delete service.");
  }
}}
>
  🗑️ Delete
</button>
        </div>
    ))
  )}
</div>
</div>

     <form className="admin-form" onSubmit={handleSubmit}>
        <h2>➕ Add New Service</h2>

        <input
          type="text"
          name="name"
          placeholder="Service Name"
          value={formData.name}
          onChange={handleChange}
        />

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          <option>Hospital</option>
          <option>Police Station</option>
          <option>Fire Station</option>
          <option>Medical Store</option>
          <option>ATM</option>
          <option>Petrol Pump</option>
          <option>Bus Stop</option>
          <option>Parking</option>
          <option>Restaurant</option>
        </select>

        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
        />

        <input
          type="text"
          name="address"
          placeholder="Address"
          value={formData.address}
          onChange={handleChange}
        />

        <input
          type="number"
          name="latitude"
          placeholder="Latitude"
          value={formData.latitude}
          onChange={handleChange}
        />

        <input
          type="number"
          name="longitude"
          placeholder="Longitude"
          value={formData.longitude}
          onChange={handleChange}
        />

        <input
          type="text"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
        />

        <input
          type="text"
          name="openingHours"
          placeholder="Opening Hours"
          value={formData.openingHours}
          onChange={handleChange}
        />
<button
  type="submit"
  className="add-service-btn"
>
  {editingService ? "✏️ Update Service" : "➕ Add Service"}
</button>
</form>
      
      
    </div>
    
  );
}

export default AdminPanel;