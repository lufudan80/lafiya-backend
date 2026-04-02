const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// --- REGISTER A NEW FAMILY ACCOUNT ---
exports.registerUser = async (req, res) => {
  try {
    const { fullName, email, password, familyMembers } = req.body;

    // 1. Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // 2. Encrypt the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Save the new user to the database
    user = new User({
      fullName,
      email,
      password: hashedPassword,
      familyMembers 
    });

    await user.save();

    // 4. Create a login token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ message: 'Account created successfully!', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// --- LOGIN AN EXISTING USER ---
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find the user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // 2. Check the password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // 3. Create a login token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(200).json({ message: 'Login successful!', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// --- GET LOGGED IN USER DATA (PROTECTED) ---
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password'); 
    
    if (!user) {
      return res.status(404).json({ message: 'User not found in vault' });
    }

    res.status(200).json(user);
    
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while fetching profile' });
  }
};

// --- UPDATE USER VAULT DATA (PROTECTED) ---
exports.updateUserData = async (req, res) => {
  try {
    // 🔌 FIXED: Added familyMembers so the "+ Add Family Member" button successfully saves!
    const { medications, auditHistory, vaultFiles, familyMembers } = req.body;

    // Build the package of what needs to be updated
    let updateFields = {};
    if (medications) updateFields.medications = medications;
    if (auditHistory) updateFields.auditHistory = auditHistory;
    if (vaultFiles) updateFields.vaultFiles = vaultFiles;
    if (familyMembers) updateFields.familyMembers = familyMembers;

    // Find the VIP user and update their vault slots
    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updateFields },
      { new: true } // Tells MongoDB to send back the newly updated data
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'Vault updated successfully!', user: updatedUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error while updating data' });
  }
};

// 🩺 NEW: Public Doctor Portal Route (Read-Only)
exports.getFamilyForDoctor = async (req, res) => {
  try {
    // We look up the family using the ID from the URL
    const family = await User.findOne({ email: req.params.id });
    
    if (!family) {
      return res.status(404).json({ message: "Family records not found." });
    }

    // 🔒 SECURITY: We strip out the password and ONLY send the medical data
    const secureMedicalData = {
      id: family.email,
      familyName: family.fullName,
      members: family.familyMembers,
      medications: family.medications,
      vaultFiles: family.vaultFiles,
      auditHistory: family.auditHistory
    };

    res.status(200).json(secureMedicalData);
  } catch (error) {
    console.error("Doctor Portal Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};