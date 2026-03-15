import { Router, type IRouter } from "express";
import healthRouter from "./health";
import grokipediaRouter from "./grokipedia";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/grokipedia", grokipediaRouter);

export default router;
