// import app from './app.js';
// import 'dotenv/config';
// import { connectDB } from './config/connection.js';

// const PORT = Number(process.env.PORT || 5000);

// const startServer = async () => {
//   try {
//     await connectDB();
//     app.listen(PORT, () => {
//       console.log(`SUMS server running on http://localhost:${PORT}`);
//     });
//   } catch (error) {
//     console.error('Failed to start server:', error);
//   }
// };

// startServer();
import dns from 'node:dns';
import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/connection.js';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`SUMS server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();