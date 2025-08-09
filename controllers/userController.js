const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const loginUser = async (req, res) => {
  console.log("LOGIN STARTED");
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: true,
      message: "Email and password are required.",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      error: true,
      message: "Invalid email format.",
    });
  }

  try {
    // MongoDB native driver query
    const user = await req.db.collection("users").findOne({ email });

    if (!user) {
      console.log("User does not exist");
      return res.status(401).json({
        error: true,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("Wrong email or password");
      return res.status(401).json({
        error: true,
        message: "Invalid email or password.",
      });
    }

    const bearerExpiresIn =
      parseInt(req.body.bearerExpiresInSeconds ?? req.query.bearerExpiresInSeconds) || 600;

    const secret = process.env.JWT_SECRET || "default-secret";
    const bearerToken = jwt.sign(
      { email: user.email, id: user._id },
      secret,
      { expiresIn: bearerExpiresIn }
    );

    // If you want to save refresh token:
    /*
    const refreshToken = jwt.sign(
      { email: user.email, id: user._id },
      process.env.JWT_REFRESH_SECRET || "default-refresh-secret",
      { expiresIn: refreshExpiresIn }
    );

    await req.db.collection("users").updateOne(
      { _id: user._id },
      { $set: { refresh_token: refreshToken, updated_at: new Date() } }
    );
    */

    return res.status(200).json({
      bearerToken: {
        token: bearerToken,
        token_type: "Bearer",
        expires_in: bearerExpiresIn,
      },
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      error: true,
      message: "Internal server error.",
    });
  }
};

module.exports = { loginUser };
