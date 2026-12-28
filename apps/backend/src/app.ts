import express, { Request, Response } from 'express';
import cors from 'cors';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
const envFile = process.env.NODE_ENV === 'development' ? '.env.local' : '.env.production';
dotenv.config({ path: envFile });
import appRouter from './routes';
import createContext from './context';

const client_url = process.env.CLIENT_URL ?? "*";
const app = express();

app.use(cors({ origin: client_url, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req: Request, res: Response) => {
    try {
        return res.json({ message: "Hello from lunatictype server" });
    }
    catch (error) {
        console.error(error);
    }
})

app.use('/api', createExpressMiddleware({ router: appRouter, createContext }));

export default app;
