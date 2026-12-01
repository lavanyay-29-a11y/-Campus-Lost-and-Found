const express = require("express");

const Item = require("../models/item");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();


// GET ALL ITEMS
router.get("/", async (req, res) => {
    try {
        const { type, category, search } = req.query;

        const filter = {};

        if (type && type !== "All") {
            filter.type = type;
        }

        if (category && category !== "All") {
            filter.category = category;
        }

        if (search) {
            filter.$or = [
                {
                    title: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    location: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        const items = await Item.find(filter)
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get items",
            error: error.message
        });
    }
});


// GET SINGLE ITEM
router.get("/:id", async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("createdBy", "name email");

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.json(item);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get item"
        });
    }
});


// CREATE ITEM
router.post("/", protect, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            type,
            location,
            date,
            imageUrl
        } = req.body;

        if (
            !title ||
            !description ||
            !category ||
            !type ||
            !location ||
            !date
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            type,
            location,
            date,
            imageUrl: imageUrl || "",
            createdBy: req.user._id
        });

        res.status(201).json({
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to create item",
            error: error.message
        });
    }
});


// UPDATE ITEM
router.put("/:id", protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const isOwner =
            item.createdBy.toString() === req.user._id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You cannot edit this item"
            });
        }

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.json({
            message: "Item updated successfully",
            item: updatedItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to update item",
            error: error.message
        });
    }
});


// DELETE ITEM
router.delete("/:id", protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const isOwner =
            item.createdBy.toString() === req.user._id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You cannot delete this item"
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        res.json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete item"
        });
    }
});


// MARK RESOLVED
router.patch("/:id/resolve", protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const isOwner =
            item.createdBy.toString() === req.user._id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "You cannot resolve this item"
            });
        }

        item.status = "Resolved";

        await item.save();

        res.json({
            message: "Item marked as resolved",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to resolve item"
        });
    }
});


// ADMIN: GET ALL ITEMS
router.get("/admin/all", protect, adminOnly, async (req, res) => {
    try {
        const items = await Item.find()
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get admin items"
        });
    }
});


module.exports = router;