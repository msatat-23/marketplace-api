import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { prisma } from "./lib/prisma";
import { whatsappService } from "./modules/auth/whatsapp.service";

const port = Number(process.env.PORT) || 3000;

async function startServer() {
    try {

        await prisma.$connect();

        // try {

        //     await whatsappService.initialize();

        //     console.log("WhatsApp service initialized");

        // } catch (error) {
        //     console.warn("WhatsApp service failed to initialize. Server will continue running.", error);
        // }

        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error("Failed to start server", error);
        process.exit(1);
    }
}

startServer();