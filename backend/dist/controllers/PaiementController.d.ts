import type { Request, Response } from 'express';
export declare class PaiementController {
    private service;
    getAll(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    create(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByBulletin(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEntreprise(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    generatePDF(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=PaiementController.d.ts.map