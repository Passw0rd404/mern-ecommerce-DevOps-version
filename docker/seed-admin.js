import mongoose from "mongoose";
import User from "../backend/models/user.model.js";

const email = process.env.ADMIN_EMAIL || "admin@local.dev";
const password = process.env.ADMIN_PASSWORD || "admin123";

await mongoose.connect(process.env.MONGO_URI);
if (!(await User.findOne({ email }))) {
	await User.create({ name: "Admin", email, password, role: "admin" });
	console.log(`Seeded admin ${email}`);
}
await mongoose.disconnect();
