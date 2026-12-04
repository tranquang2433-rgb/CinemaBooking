import express from "express";
import {
  getAllAccountsController,
  getAccountByIdController,
  deleteAccountController,
  updateAccountController,
} from "../Controller/account.Controller.js";
// deleteAccountController,
// updateAccountController,
import { authenticate } from "../Middleware/authenticate.middleware.js";
import { authorization } from "../Middleware/authorize.middleware.js";

const router = express.Router();
router.use(authenticate);
router.use(authorization(1));
router.get("/", getAllAccountsController);
router.get("/:id", getAccountByIdController);
router.delete("/:id", deleteAccountController);
router.put("/:id", updateAccountController);
export default router;
