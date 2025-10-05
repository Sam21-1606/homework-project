router.post("/register", async (req, res) => {
    try {
      const { name, email, password } = req.body;
  
      if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
      }
  
      // Example: hash password & save to DB
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const newUser = await User.create({
        name,
        email,
        password: hashedPassword,
      });
  
      res.status(201).json({ message: "Registration successful", user: newUser });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Registration failed" });
    }
  });
  