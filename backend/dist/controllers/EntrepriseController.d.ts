import type { Request, Response } from 'express';
export declare class EntrepriseController {
    private service;
    getAll(req: Request, res: Response): Promise<void>;
    getById(req: any, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    create(req: any, res: Response): Promise<void>;
    update(req: any, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getEmployees(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getUsers(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getPayments(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=EntrepriseController.d.ts.map