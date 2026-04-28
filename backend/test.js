const { MongoClient, ServerApiVersion } = require('mongodb');

/**
 * ⚠️ MUHAMMAD RIZWAN: 
 * Maine aapka asli password 'Rizwan007' aur database 'EducationXAI' 
 * is string mein pehle hi set kar diya hai.
 */
const uri = "mongodb+srv://rizz01107:Rizwan007@education.4puhj7f.mongodb.net/EducationXAI?retryWrites=true&w=majority";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  // Connection timeout thora barha diya hai taake slow internet par foran fail na ho
  connectTimeoutMS: 10000, 
});

async function run() {
  try {
    console.log("🔄 Connecting to MongoDB Atlas...");
    
    // Server se connect ho rahe hain
    await client.connect();
    
    // 'EducationXAI' database ko ping karke confirm kar rahe hain
    await client.db("admin").command({ ping: 1 });
    
    console.log("---------------------------------------------------------");
    console.log("✅ SUCCESS: Pinged your deployment!");
    console.log("✅ STATUS: You successfully connected to MongoDB Atlas!");
    console.log("---------------------------------------------------------");
    
  } catch (error) {
    console.log("---------------------------------------------------------");
    console.error("❌ CONNECTION FAILED!");
    console.error("Reason:", error.message);
    
    if (error.message.includes("IP")) {
      console.log("💡 Tip: Check karein ke Atlas mein 0.0.0.0/0 Active hai.");
    }
    console.log("---------------------------------------------------------");
  } finally {
    // Connection close karna zaroori hai
    await client.close();
    process.exit();
  }
}

run().catch(console.dir);