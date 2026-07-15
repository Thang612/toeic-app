import mongoose from 'mongoose';

const uri = "mongodb+srv://dangtrungthang6122003_db_user:hB7CJu8z2ld9ufFP@ignite.yyvjr0a.mongodb.net/toeic-app?appName=Ignite&retryWrites=true&w=majority";

async function run() {
  try {
    console.log("Đang kết nối tới DB...");
    await mongoose.connect(uri);
    console.log("Kết nối thành công!");

    // Định nghĩa tạm schema để test
    const TestSchema = new mongoose.Schema({ title: String }, { strict: false });
    const Test = mongoose.models.Test || mongoose.model('Test', TestSchema);

    const tests = await Test.find({});
    console.log(`Tìm thấy ${tests.length} bài Test:`);
    console.log(tests);
  } catch (err) {
    console.error("Lỗi DB:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

run();
