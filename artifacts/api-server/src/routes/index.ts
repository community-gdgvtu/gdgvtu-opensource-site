import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import organizationsRouter from "./organizations";
import projectsRouter from "./projects";
import applicationsRouter from "./applications";
import contributionsRouter from "./contributions";
import pointsRouter from "./points";
import githubRouter from "./github";
import adminRouter from "./admin";
import filesRouter from "./files";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(organizationsRouter);
router.use(projectsRouter);
router.use(applicationsRouter);
router.use(contributionsRouter);
router.use(pointsRouter);
router.use(githubRouter);
router.use(adminRouter);
router.use(filesRouter);

export default router;
