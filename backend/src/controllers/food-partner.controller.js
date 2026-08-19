const foodPartnerModel = require('../models/foodpartner.model');
const foodModel = require('../models/foodpartner.model');


async function getFoodPartnerById(req, res) {

    const foodPartnerId = req.params.id;

    const foodPartner = await foodPartnerModel.findById(foodPartnerId)
    const foodItemsByfoodPartner = await foodModel.find({
        foodPartner: foodPartnerId
    })


    if (!foodPartner) {
        return res.status(404).json({
            message: "Food Partner not found"
        });
    }
    res.status(200).json({
        message: "Food partner retrieved successfully",
        foodPartner: {
            ...foodPartner.toObject(),
            foodItems: foodItemsByfoodPartner
        }
    });

}

module.exports = {
    getFoodPartnerById
};