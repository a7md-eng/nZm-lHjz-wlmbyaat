import { Router, type IRouter } from "express";
import healthRouter from "./health";
import devicesRouter from "./devices";
import sessionsRouter from "./sessions";
import reservationsRouter from "./reservations";
import productsRouter from "./products";
import customersRouter from "./customers";
import statsRouter from "./stats";
import settingsRouter from "./settings";
import pricingRulesRouter from "./pricing_rules";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/devices", devicesRouter);
router.use("/sessions", sessionsRouter);
router.use("/reservations", reservationsRouter);
router.use("/products", productsRouter);
router.use("/customers", customersRouter);
router.use("/stats", statsRouter);
router.use("/settings", settingsRouter);
router.use("/pricing-rules", pricingRulesRouter);

export default router;
