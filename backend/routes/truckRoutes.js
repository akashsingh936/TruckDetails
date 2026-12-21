const express = require("express");
const Truck = require("../models/Truck");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const search = (req.query.search || "").trim().toUpperCase();
    const filter = search
      ? { truckNumber: { $regex: search, $options: "i" } }
      : {};
    const trucks = await Truck.find(filter).sort({ createdAt: -1 });
    res.json(trucks);
  } catch (err) {
    res.status(500).json({ message: "Server error while fetching trucks" });
  }
});

router.post("/", async (req, res) => {
  try {
    const companyName = (req.body.companyName || "").trim();
    const truckNumber = (req.body.truckNumber || "").trim().toUpperCase();
    const driverName = (req.body.driverName || "").trim();
    const phone = (req.body.phone || "").trim();
    const dlNumber = (req.body.dlNumber || "").trim().toUpperCase();

    if (!companyName || !truckNumber || !driverName || !phone || !dlNumber) {
      return res.status(400).json({ message: "Sabhi fields zaroori hain." });
    }

    const existing = await Truck.findOne({ truckNumber });
    if (existing) {
      return res.status(409).json({
        message: `Yeh truck (${truckNumber}) pehle se registered hai! Naya add nahi kiya gaya.`,
        existingRecord: existing,
      });
    }

    const created = await Truck.create({
      companyName,
      truckNumber,
      driverName,
      phone,
      dlNumber,
    });

    res.status(201).json({
      message: "Truck details successfully add ho gayi hain!",
      record: created,
    });
  } catch (err) {
    if (err.code === 11000) {
      const truckNumber = (req.body.truckNumber || "").trim().toUpperCase();
      const existing = await Truck.findOne({ truckNumber });
      return res.status(409).json({
        message: `Yeh truck (${truckNumber}) pehle se registered hai!`,
        existingRecord: existing,
      });
    }
    res.status(500).json({ message: "Server error while saving truck" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const companyName = (req.body.companyName || "").trim();
    const truckNumber = (req.body.truckNumber || "").trim().toUpperCase();
    const driverName = (req.body.driverName || "").trim();
    const phone = (req.body.phone || "").trim();
    const dlNumber = (req.body.dlNumber || "").trim().toUpperCase();

    if (!companyName || !truckNumber || !driverName || !phone || !dlNumber) {
      return res.status(400).json({ message: "Sabhi fields zaroori hain." });
    }

    const duplicate = await Truck.findOne({
      truckNumber,
      _id: { $ne: req.params.id },
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Yeh truck (${truckNumber}) kisi aur record mein pehle se hai!`,
        existingRecord: duplicate,
      });
    }

    const updated = await Truck.findByIdAndUpdate(
      req.params.id,
      { companyName, truckNumber, driverName, phone, dlNumber },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Truck record nahi mila." });
    }

    res.json({
      message: "Truck details update ho gayi hain!",
      record: updated,
    });
  } catch (err) {
    res.status(500).json({ message: "Update karte waqt server error aaya." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Truck.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Truck record nahi mila." });
    }
    res.json({ message: "Truck record delete ho gaya." });
  } catch (err) {
    res.status(500).json({ message: "Delete karte waqt server error aaya." });
  }
});

module.exports = router;
