const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const supabase = require("../config/supabaseClient");

const JWT_SECRET = process.env.JWT_SECRET;

/*
SIGNUP
*/
async function signup(req, res) {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password required",
      });
    }

    // check if user exists
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .limit(1);

    if (existing && existing.length > 0) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    // hash password
    const password_hash = await bcrypt.hash(password, 10);

    // insert user
    const { data, error } = await supabase
      .from("users")
      .insert({
        email,
        password_hash,
        name,
      })
      .select("id,email,name")
      .single();

    if (error) {
      throw error;
    }

    // create token
    const token = jwt.sign({ userId: data.id, email: data.email }, JWT_SECRET);

    res.json({
      message: "User created",
      token,
      user: data,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Signup failed",
    });
  }
}

/*
LOGIN
*/
async function login(req, res) {
  try {
    const { email, password } = req.body;

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

    if (error || !user) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Login failed",
    });
  }
}

module.exports = {
  signup,
  login,
};
