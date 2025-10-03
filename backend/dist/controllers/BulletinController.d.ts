import type { Request, Response } from 'express';
export declare class BulletinController {
    private service;
    getAll(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    create(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEmploye(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEntreprise(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    markAsPaid(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    generatePDF(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=BulletinController.d.ts.map