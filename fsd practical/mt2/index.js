const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    name: String,
    age: Number,
    course: String
});

const Student = mongoose.model("Student", studentSchema, "students");

async function main() {
    try {
        await mongoose.connect(
            "mongodb://127.0.0.1:27017/studentDB"
        );

        console.log("MongoDB Connected Successfully");

        const records = [
            {name: "Anjali", age: 21, course: "BTech CSE"},
            {name: "Rahul", age: 19, course: "BCA"},
            {name: "Simran", age: 22, course: "MCA"},
            {name: "Karan", age: 20, course: "BSc IT"},
            {name: "Riya", age: 23, course: "BTech IT"}
        ];

        for (const student of records) {
            await Student.updateOne(
                {name: student.name},
                {$set: student},
                {upsert: true}
            );
        }

        console.log("\n1. Five Student Records:");
        console.table(await Student.find().select("-id -_v").lean());

        console.log("\n2. Students Older Than 20:");

        console.table(await Student.find({
            age: {$gt: 20}
        }).select("-id -_v").lean());

        
        await Student.updateOne(
            {name: "Anjali"},
            {$set: {age: 24}}
        );

        console.log("\n3. Updated Student:");

        console.table(await Student.find({
            name: "Anjali"
        }).select("-id -_v").lean());

        const result = await Student.deleteOne({name: "Rahul"});

        console.log("\n4. Deleted Records:", result.deletedCount);
        console.log("\n5. Final Student Records:");

        console.table(await Student.find().select("-id -_v").lean());

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

main();
