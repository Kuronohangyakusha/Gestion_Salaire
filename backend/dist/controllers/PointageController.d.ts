import type { Request, Response } from 'express';
export declare class PointageController {
    private service;
    getAll(req: Request, res: Response): Promise<void>;
    getById(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    create(req: Request, res: Response): Promise<void>;
    update(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    delete(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEmploye(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getByEntreprise(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    checkTodayAttendance(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    markAbsent(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    generateQRCode(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    validateQRCode(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    markAbsentsForToday(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getMonthlyStats(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=PointageController.d.ts.map