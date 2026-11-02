import { Router } from "express";
import * as controller from "./listing-form-definition.controller";

const router = Router();

router.get("/category/:id", controller.getCategoryFormDefinition);

export default router;