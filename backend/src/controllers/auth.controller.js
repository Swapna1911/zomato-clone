const User = require("../models/user.model");
const foodPartnerModel = require("../models/foodpartner.model")
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

async function registerUser(req, res) {
    try {
        console.log("REGISTER DATA:", req.body);

        const {
            fullName,
            phone,
            email,
            password
        } = req.body;

        // Remove unnecessary spaces
        const cleanFullName = fullName?.trim();
        const cleanEmail = email?.trim().toLowerCase();
        const cleanPhone = phone?.trim();

        // Check required fields
        if (!cleanFullName || !cleanPhone || !cleanEmail || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check email or phone already exists
        const existingUser = await User.findOne({
            $or: [
                { email: cleanEmail },
                { phone: cleanPhone }
            ]
        });

        if (existingUser) {
            if (existingUser.email === cleanEmail) {
                return res.status(400).json({
                    message: "Email already exists"
                });
            }

            return res.status(400).json({
                message: "Phone number already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            fullName: cleanFullName,
            email: cleanEmail,
            phone: cleanPhone,
            password: hashedPassword
        });

        console.log("USER CREATED:", user._id);

        // Create JWT
        const token = jwt.sign(
            {
                id: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        console.log("TOKEN CREATED");

        // Cookie
        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000
        });

        // Response
        return res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: user._id,
                fullName: user.fullName,
                phone: user.phone,
                email: user.email
            }
        });

    } catch (error) {
        console.log("REGISTER ERROR:", error);

        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
}


async function loginUser(req, res) {
    const { email, password } = req.body;
    //find user
    const user = await User.findOne({
        email
    })
    //user not found
    if(!user){
        return res.status(400).json({
            message: " Invalid email or password"
        })
    }
    //compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
 //wrong password 
    if (!isPasswordValid) {
        return res.status(400).json({
            message: "Invalid eamil or password"
        })
    }
    //generate jwt
   const token = jwt.sign({
    id: user._id,
   }, process.env.JWT_SECRET ) 
   console.log("LOGIN TOKEN:", token);
   //store token in cookie
   res.cookie("token", token)
//Response
   res.status(200).json({
    message: "User logged in successfully",
    user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName
    }
   });

 
}

function logoutUser(req, res){
    res.clearCookie("token");
    res.status(200).json({
        message: "User logged out successfully"
    });
}

async function registerFoodPartner(req, res){
    const { name, email, password, phone, address, contactName } = req.body;
    const isAccountAlreadyExists = await foodPartnerModel.findOne({
        email
    })
    if (isAccountAlreadyExists){
        return res.status(400).json({
            message: "Food partner account already exists"
        })
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const foodPartner = await foodPartnerModel.create({
        name,
        email,
        phone,
        address,
        contactName,
        password: hashedPassword,
    })

    const token = jwt.sign({
        id: foodPartner._id,
    }, process.env.JWT_SECRET)

    res.cookie("token", token)

    res.status(201).json({
        message: "Food partner registered successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
            phone: foodPartner.phone,
            address: foodPartner.address,
            contactName: foodPartner.contactName
        }
    })


}

async function loginFoodPartner(req, res) {
    try {
        console.log("FOOD PARTNER LOGIN DATA:", req.body);

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const foodPartner = await foodPartnerModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (!foodPartner) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            foodPartner.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: foodPartner._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Food partner logged in successfully",
            foodPartner: {
                _id: foodPartner._id,
                email: foodPartner.email,
                name: foodPartner.name
            }
        });

    } catch (error) {
        console.log("FOOD PARTNER LOGIN ERROR:", error);

        return res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
}

function logoutFoodPartner(req, res){
    res.clearCookie("token");
    res.status(200).json({
        message: "Food Partner logged out successfully"
    });
}

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner
};