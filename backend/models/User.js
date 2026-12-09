
const mongoose = require("mongoose");


const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },
    role: {
    type: String,
    enum: ["CREATOR", "APPROVER"],
    required: true
},


resetOtpHash: {
    type: String,
    default: null
},

resetOtpExpires: {
    type: Date,
    default: null
},

resetOtpAttempts: {
    type: Number,
    default: 0
},

resetOtpLastSent: {
    type: Date,
    default: null
}
       
   

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
