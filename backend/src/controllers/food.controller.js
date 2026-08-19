const foodModel = require("../models/food.model");
const Like = require("../models/likes.model");
const storageService = require("../services/storage.service");
const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")
const { v4: uuid } = require("uuid");


async function createFood(req, res) {
    try {

        console.log("FOOD PARTNER:", req.foodPartner);
        console.log("BODY:", req.body);
        console.log("FILE:", req.file);

        // Check food partner
        if (!req.foodPartner) {
            return res.status(401).json({
                message: "Food partner not authenticated"
            });
        }

        // Check video
        if (!req.file) {
            return res.status(400).json({
                message: "Video is required"
            });
        }

        // Check name and description
        if (!req.body.name || !req.body.description) {
            return res.status(400).json({
                message: "Name and description are required"
            });
        }

        // Upload video
        const fileUploadResult =
            await storageService.uploadFile(
                req.file.buffer,
                uuid()
            );

        // Create food
        const foodItem = await foodModel.create({
            name: req.body.name,
            description: req.body.description,
            video: fileUploadResult.url,
            foodPartner: req.foodPartner._id
        });

        return res.status(201).json({
            message: "Food created successfully",
            food: foodItem
        });

    } catch (error) {

        console.log("CREATE FOOD ERROR:", error);

        return res.status(500).json({
            message: "Food creation failed",
            error: error.message
        });
    }
}


async function getFoodItems(req, res) {
    try {

        const foodItems = await foodModel.find({});

        return res.status(200).json({
            message: "Food items fetched successfully",
            foodItems
        });

    } catch (error) {

        console.log("GET FOOD ERROR:", error);

        return res.status(500).json({
            message: "Failed to fetch food items",
            error: error.message
        });
    }
}

async function likeFood(req, res) {
    const { foodId } =req.body;
    const user = req.user;

    const isAlreadyLiked = await likeModel.findOne({
        user: user._id,
        food: foodId   
    })

    if (isAlreadyLiked) {
        await likeModel.deleteOne({
            user: user._id,
            food: foodId
        })

        await foodModel.findByIdAndUpdate(foodId, {
            $inc: { likeCount: -1 }
        })

        return res.status(200).json({
            message: "Food unliked successfully",
    })

    }

    const like = await likeModel.create({
        user: user._id,
        food: foodId
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { likeCount: 1}
    })

    res.status(201).json({
        message: "Food liked successfully",
        like
    })

 
}

async function saveFood(req, res) {
    try {
        const { foodId } = req.body;
        const user = req.user;

        if (!foodId) {
            return res.status(400).json({
                message: "Food ID is required"
            });
        }

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const food = await foodModel.findById(foodId);

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        const isAlreadySaved = await saveModel.findOne({
            user: user._id,
            food: foodId
        });

        // UNSAVE
        if (isAlreadySaved) {

            await saveModel.deleteOne({
                user: user._id,
                food: foodId
            });

            await foodModel.findByIdAndUpdate(
                foodId,
                {
                    $inc: {
                        savesCount: -1
                    }
                }
            );

            return res.status(200).json({
                message: "Food unsaved successfully",
                saved: false
            });
        }

        // SAVE
        const save = await saveModel.create({
            user: user._id,
            food: foodId
        });

        await foodModel.findByIdAndUpdate(
            foodId,
            {
                $inc: {
                    savesCount: 1
                }
            }
        );

        return res.status(201).json({
            message: "Food saved successfully",
            saved: true,
            save
        });

    } catch (error) {

        console.error("SAVE FOOD ERROR:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
}

async function getSaveFood(req, res) {
    try {
        const user = req.user;

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        const savedFoods = await saveModel
            .find({
                user: user._id
            })
            .populate("food");

        if (!savedFoods || savedFoods.length === 0) {
            return res.status(404).json({
                message: "No saved foods found"
            });
        }

        return res.status(200).json({
            message: "Saved foods retrieved successfully",
            savedFoods: savedFoods
        });

    } catch (error) {
        console.error("GET SAVED FOOD ERROR:", error);

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
}


module.exports = {
    createFood,
    getFoodItems,
    likeFood,
    saveFood,
    getSaveFood
};