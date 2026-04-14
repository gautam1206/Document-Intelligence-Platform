"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginController = exports.registerController = void 0;
const authService_1 = require("../services/authService");
const registerController = async (req, res) => {
    try {
        const { email, password, name } = req.body;
        const result = await (0, authService_1.register)(email, password, name);
        res.status(201).json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.registerController = registerController;
const loginController = async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await (0, authService_1.login)(email, password);
        res.json(result);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
};
exports.loginController = loginController;
