// ====================================================================
// WHATSAPP SERVICE - TEMPORARILY DISABLED
// This service is not being used right now
// Uncomment when ready to use WhatsApp integration
// ====================================================================

// import qrcode from "qrcode-terminal";
// import { Client, LocalAuth } from "whatsapp-web.js";

// type SendWhatsappMessageInput = {
//     phone: string;
//     message: string;
// };

// class WhatsappService {
//     private client: Client;
//     private isReady = false;

//     constructor() {
//         this.client = new Client({
//             authStrategy: new LocalAuth({
//                 clientId: "dev-auth-whatsapp",
//             }),
//             puppeteer: {
//                 headless: true,
//                 args: ["--no-sandbox", "--disable-setuid-sandbox"],
//             },
//         });

//         this.client.on("qr", (qr) => {
//             console.log("Scan this WhatsApp QR:");
//             qrcode.generate(qr, { small: true });
//         });

//         this.client.on("ready", () => {
//             this.isReady = true;
//             console.log("WhatsApp is ready");
//         });

//         this.client.on("authenticated", () => {
//             console.log("WhatsApp authenticated");
//         });

//         this.client.on("auth_failure", (msg) => {
//             this.isReady = false;
//             console.error("WhatsApp auth failure:", msg);
//         });

//         this.client.on("disconnected", (reason) => {
//             this.isReady = false;
//             console.error("WhatsApp disconnected:", reason);
//         });
//     }

//     async initialize(): Promise<void> {
//         await this.client.initialize();
//     }

//     async sendMessage(input: SendWhatsappMessageInput): Promise<void> {
//         if (!this.isReady) {
//             throw new Error("WhatsApp client is not ready");
//         }

//         const chatId = this.formatPhone(input.phone);

//         console.log("WHATSAPP SEND", {
//             inputPhone: input.phone,
//             chatId,
//             sender: this.client.info?.wid?._serialized,
//         });


//         await this.client.sendMessage(chatId, input.message);
//     }
//     async restart() {
//         await this.client.logout();
//         await this.client.destroy();

//         await this.client.initialize();
//     }
//     private formatPhone(phone: string): string {
//         const normalized = phone.replace(/[^\d]/g, "");
//         return `${normalized}@c.us`;
//     }
// }

// export const whatsappService = new WhatsappService();

// ====================================================================
// MOCK WHATSAPP SERVICE - FOR DEVELOPMENT WITHOUT WHATSAPP
// This mock service logs messages instead of sending them via WhatsApp
// ====================================================================

type SendWhatsappMessageInput = {
    phone: string;
    message: string;
};

class WhatsappServiceMock {
    async initialize(): Promise<void> {
        console.log("⚠️ WhatsApp service is DISABLED - Using mock service");
    }

    async sendMessage(input: SendWhatsappMessageInput): Promise<void> {
        console.log("📱 [MOCK] WhatsApp message would be sent:");
        console.log("   To:", input.phone);
        console.log("   Message:", input.message);
        console.log("   (WhatsApp service is currently disabled)");
    }

    async restart(): Promise<void> {
        console.log("⚠️ WhatsApp restart called (mock - no action taken)");
    }
}

export const whatsappService = new WhatsappServiceMock();