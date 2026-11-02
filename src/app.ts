import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes";
import { errorMiddleware } from "./core/middleware/error.middleware";
import { notFoundMiddleware } from "./core/middleware/not-found.middleware";

const app = express();

app.use(helmet());
app.use(cors({
    origin: [
        "http://localhost:3000",
        "http://localhost:3001",
        "https://market-sy.netlify.app"],
}));
app.use(express.json());

app.get("/", (_req, res) => {
    res.json({
        message: "API is running",
    });
});

app.use("/api", routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;