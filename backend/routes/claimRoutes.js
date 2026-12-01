const express = require("express");

const Claim = require("../models/claim");
const Item = require("../models/item");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();


// CREATE CLAIM
router.post("/", protect, async (req, res) => {
    try {
        const { itemId, message } = req.body;

        if (!itemId || !message) {
            return res.status(400).json({
                message: "Item ID and message are required"
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.type !== "Found") {
            return res.status(400).json({
                message: "Only found items can be claimed"
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimant: req.user._id
        });

        if (existingClaim) {
            return res.status(400).json({
                message: "You already submitted a claim"
            });
        }

        const claim = await Claim.create({
            item: itemId,
            claimant: req.user._id,
            message
        });

        res.status(201).json({
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to submit claim",
            error: error.message
        });
    }
});


// MY CLAIMS
router.get("/my", protect, async (req, res) => {
    try {
        const claims = await Claim.find({
            claimant: req.user._id
        })
            .populate("item")
            .sort({ createdAt: -1 });

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get claims"
        });
    }
});


// ADMIN: GET ALL CLAIMS
router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimant", "name email")
            .sort({ createdAt: -1 });

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get claims"
        });
    }
});


// ADMIN: APPROVE / REJECT CLAIM
router.patch("/:id", protect, adminOnly, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid claim status"
            });
        }

        const claim = await Claim.findById(req.params.id);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        claim.status = status;

        await claim.save();

        if (status === "Approved") {
            await Item.findByIdAndUpdate(
                claim.item,
                {
                    status: "Resolved"
                }
            );
        }

        res.json({
            message: `Claim ${status.toLowerCase()} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update claim"
        });
    }
});


module.exports = router;