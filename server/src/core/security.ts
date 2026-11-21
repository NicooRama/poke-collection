import {NextFunction, Request, Response} from "express";
import {constants} from "http2";
import {ApiError} from "@consus/node-core";
import cors from "cors";
import helmet from "helmet";
import {rateLimit} from "express-rate-limit";
import {config} from "./config";

const isProduction = process.env.NODE_ENV === 'production';

/**
 * El cliente lo sirve este mismo server (y en desarrollo, Vite con un proxy): para
 * el navegador la API es del mismo origen y CORS no hace falta. Solo se habilitan
 * los orígenes de `CORS_ORIGINS`, para algún cliente que viva en otro dominio.
 */
export const corsMiddleware = cors({
    origin: config.corsOrigins,
    exposedHeaders: 'X-Total-Count',
});

/**
 * Headers de seguridad y CSP. La CSP solo aplica a lo que sirve Express (el build
 * del cliente en producción); en desarrollo la página la sirve Vite.
 * - Google Fonts.
 * - Imágenes de cualquier `https`: los sprites y fotos de las cartas vienen de otros sitios.
 */
export const helmetMiddleware = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
            mediaSrc: ["'self'", 'blob:', 'https:'],
            fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
            connectSrc: ["'self'", `https://${config.auth0.domain}`],
            frameSrc: ["'self'", `https://${config.auth0.domain}`],
            workerSrc: ["'self'", 'blob:'],
            manifestSrc: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'self'"],
            upgradeInsecureRequests: isProduction ? [] : null,
        },
    },
    /* Con `no-referrer` (el default de helmet) los embeds de YouTube no reproducen. */
    referrerPolicy: {policy: 'strict-origin-when-cross-origin'},
    /* Sin `includeSubDomains`: el dominio lo comparten otras apps. */
    strictTransportSecurity: isProduction ? {maxAge: 31536000, includeSubDomains: false} : false,
});

/** Un body que no se puede leer es culpa del cliente: 413 si es muy grande, 400 si no es JSON válido. */
export const bodyParserErrorMiddleware = (error: any, req: Request, res: Response, next: NextFunction) => {
    if (error?.type === 'entity.too.large') {
        return next(new ApiError(constants.HTTP_STATUS_PAYLOAD_TOO_LARGE, 'Payload Too Large', `El body supera el máximo de ${error.limit} bytes`));
    }
    if (error?.type === 'entity.parse.failed') {
        return next(new ApiError(constants.HTTP_STATUS_BAD_REQUEST, 'Bad Request', 'El body no es un JSON válido'));
    }
    next(error);
};

/* Lo que llega desde la red interna (otros containers, un MCP) no es un usuario:
   no cuenta para el tope. Desde afuera no se puede falsear (ver `trust proxy` en app.ts). */
const PRIVATE_IP = /^(::1$|127\.|10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|::ffff:(127|10)\.|::ffff:172\.(1[6-9]|2\d|3[01])\.|::ffff:192\.168\.|f[cd][0-9a-f]{2}:)/i;
export const isInternalRequest = (req: Request) => PRIVATE_IP.test(req.ip || '');

const tooManyRequests = (detail: string) => ({status: 429, title: 'Too Many Requests', detail});

/** Tope de pedidos por IP: alcanza de sobra para usar la app y frena a un script que martille la API. */
export const apiRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 1000,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: isInternalRequest,
    message: tooManyRequests('Demasiados pedidos. Esperá unos minutos y volvé a intentar.'),
});
