import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const dataPath = "../database/db.json";

import { database } from "../prisma/db.ts";

const login = async (req, res) => {
  const users = await database.orm.public.User.all();
  const { username, password } = req.body;

  const user = users.find((user) => {
    if (user.username === username) {
      return user;
    }
  });
  bcrypt.compare(password, user.passwordHash, (err, isMatch) => {
    if (err) {
      console.error("Error comparing passwords:", err);
      return res.status(500).json({
        message: "An error occurred while processing your request.",
      });
    }
    if (isMatch) {
      console.log("Password match for user:", username);
      const payload = {
        name: user.username,
        role: user.role,
      };
      const secretKey = process.env.JWT_SECRET;

      const token = jwt.sign(payload, secretKey, { expiresIn: "3h" });
      // set up cookie
      res.cookie("token", token, {
        httpOnly: true, // prevent client side JS access
        secure: false, // not using https
        sameSite: "strict", // prevent CSRF attacks?
      });
      return res.json({
        username: user.username,
        displayname: user.displayname,
        role: user.role,
        message: "Login successful!",
        token: token,
      });
    } else {
      console.log("Password mismatch for user:", username);
      return res.status(401).json({ message: "Invalid username or password." });
    }
  });
};

const logout = (req, res) => {
  res.clearCookie("token");
  console.log("logout endpoint hit");
  return res.status(200).json({ message: "logged out" });
};

const check = (req, res) => {
  console.log("/auth/check endpoint hit");
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const session = jwt.verify(token, process.env.JWT_SECRET);
    return res.status(200).json({
      authenticated: true,
      user: {
        username: session.name,
        role: session.role,
      },
    });
  } catch (error) {
    return res.status(401).json({ authenticated: false });
  }
};

export { login, check, logout };
