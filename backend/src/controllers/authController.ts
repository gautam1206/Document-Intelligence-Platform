import { Request, Response } from 'express';
import { register, login } from '../services/authService';

interface AuthRequest extends Request {
  body: {
    email: string;
    password: string;
    name?: string;
  };
}

export const registerController = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name } = req.body;
    const result = await register(email, password, name);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const loginController = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await login(email, password);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};