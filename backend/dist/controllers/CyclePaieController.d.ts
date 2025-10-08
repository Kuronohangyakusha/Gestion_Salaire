import type { Request, Response } from 'express';
export declare class CyclePaieController {
    private service;
    getAll(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    create(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEntreprise(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    generateBulletins(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    regenerateBulletins(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    closeCycle(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=CyclePaieController.d.ts.map