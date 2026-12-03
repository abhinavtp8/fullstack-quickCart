import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const user = req.body;
    const newUser = await User.create(user);
    res.status(201).json({
      message: "Registration completed",
      success: true,
      newUser,
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const isExist = await User.findOne({ email: email }); //db name : data

    if (!isExist) {
      return res
        .status(404)
        .json({ success: false, message: "User not exist" });
    }

    const auth = await bcrypt.compare(password, isExist.password);

    if (!auth) {
      return res
        .status(401)
        .json({ message: "Incorrect Password", success: false });
    }

    console.log("JWT_SECRET exists:", Boolean(process.env.JWT_SECRET));
    console.log("JWT_SECRET length:", process.env.JWT_SECRET?.length);

    //token creation
    const token = jwt.sign(
      { id: isExist._id, email: isExist.email, role: isExist.role },
      process.env.JWT_SECRET,
      { expiresIn: "1hr" },
    );
    // console.log(token);

    //save cookies
    // res.cookie("token", token, { maxAge: 60 * 60 * 1000 }) //min * sec * 1000 as mil-sec
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login success",
      success: true,
      user: {
        _id: isExist._id,
        email: isExist.email,
        role: isExist.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const getUser = async (req, res) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ message: error.message, success: false });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};