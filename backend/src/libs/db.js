import mogoose from 'mongoose';

export const connectDB = async () => {
    try {
        await mogoose.connect(process.env.MONGODB_CONNECTIONSTRING);
        console.log('MongoDB connected');
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
}