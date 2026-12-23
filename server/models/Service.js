const mongoose = require("mongoose");


const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Hospital",
        "Police Station",
        "Fire Station",
        "Medical Store",
        "ATM",
        "Petrol Pump",
        "Bus Stop",
        "Parking",
        "Restaurant",
      ],
    },

    description: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      required: true,
    },

    latitude: {
      type: Number,
      required: true,
    },

    longitude: {
      type: Number,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    openingHours: {
      type: String,
      default: "Open 24 Hours",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Service", serviceSchema);