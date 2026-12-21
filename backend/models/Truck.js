const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    truckNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    driverName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    dlNumber: { type: String, required: true, uppercase: true, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Truck", truckSchema);
