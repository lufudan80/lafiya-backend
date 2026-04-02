const mongoose = require('mongoose');

// This is the blueprint for how LafiyaHub saves a family account
const userSchema = new mongoose.Schema({
  fullName: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true // No two users can have the same email (This holds the Lafiya ID)
  },
  password: { 
    type: String, 
    required: true 
  },
  familyMembers: [{
    name: { type: String },
    relationship: { type: String },
    dob: { type: Date },
    gender: { type: String } // Added this just in case your frontend sends it!
  }],
  
  // --- 🔌 THE NEW MIGRATION VAULTS ---
  
  medications: [{
    id: { type: Number },
    name: { type: String },
    member: { type: String },
    dosesPerDay: { type: Number },
    dosesTakenToday: { type: Number },
    totalDays: { type: Number },
    startDate: { type: Number }, 
    lastCheckedDate: { type: String }
  }],
  
  auditHistory: [{
    id: { type: Number },
    date: { type: String },
    time: { type: String },
    status: { type: String }
  }],
  
  // 🔓 FIXED: Changed to a flexible array so Mongoose accepts the Cloud URLs without deleting them!
  vaultFiles: { 
    type: Array, 
    default: [] 
  },

  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('User', userSchema);