import type { Request, Response } from 'express';
export declare class DashboardController {
    private employeService;
    private paiementService;
    getKPIs(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getPayrollChart(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getUpcomingPayments(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=DashboardController.d.ts.map