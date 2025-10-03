import { EmployeService } from '../services/EmployeService.js';
import { PaiementService } from '../services/PaiementService.js';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class DashboardController {
    employeService = new EmployeService();
    paiementService = new PaiementService();
    async getKPIs(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            // Get employees count
            const employees = await this.employeService.getAllByEntreprise(entrepriseId);
            const activeEmployees = employees.filter(emp => emp.actif).length;
            // Get current cycle (latest cycle)
            const currentCycle = await prisma.cyclePaie.findFirst({
                where: { entrepriseId },
                orderBy: { id: 'desc' }
            });
            let totalPayroll = 0;
            let paidAmount = 0;
            if (currentCycle) {
                // Get bulletins for current cycle
                const bulletins = await prisma.bulletin.findMany({
                    where: { cycleId: currentCycle.id },
                    include: { paiements: true }
                });
                // Calculate total payroll for current cycle
                totalPayroll = bulletins.reduce((sum, bulletin) => sum + bulletin.netAPayer, 0);
                // Calculate paid amount for current cycle
                paidAmount = bulletins.reduce((sum, bulletin) => sum + bulletin.paiements.reduce((pSum, payment) => pSum + payment.montant, 0), 0);
            }
            else {
                // Fallback to base salaries if no cycle
                totalPayroll = employees
                    .filter(emp => emp.actif)
                    .reduce((sum, emp) => sum + emp.montantBase, 0);
                paidAmount = 0;
            }
            const remainingAmount = totalPayroll - paidAmount;
            // Get attendance statistics for today
            const today = new Date();
            const startOfDay = new Date(today);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(today);
            endOfDay.setHours(23, 59, 59, 999);
            const todayAttendances = await prisma.pointage.findMany({
                where: {
                    entrepriseId,
                    date: {
                        gte: startOfDay,
                        lte: endOfDay
                    }
                }
            });
            const presentToday = todayAttendances.filter(att => att.statut === 'PRESENT').length;
            const lateToday = todayAttendances.filter(att => att.statut === 'RETARD').length;
            const absentToday = Math.max(0, activeEmployees - presentToday - lateToday);
            const kpis = {
                totalPayroll,
                paidAmount,
                remainingAmount,
                activeEmployees,
                presentToday,
                lateToday,
                absentToday
            };
            res.json(kpis);
        }
        catch (error) {
            res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
    async getPayrollChart(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            // Generate last 6 months of payroll data based on bulletins
            const chartData = [];
            const now = new Date();
            for (let i = 5; i >= 0; i--) {
                const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const monthName = date.toLocaleDateString('fr-FR', { month: 'long' });
                const year = date.getFullYear();
                const month = date.getMonth() + 1; // JavaScript months are 0-based
                // Get bulletins for this month/year
                const bulletins = await prisma.bulletin.findMany({
                    where: {
                        employe: { entrepriseId },
                        cycle: {
                            annee: year,
                            mois: month
                        }
                    }
                });
                const monthlyPayroll = bulletins.reduce((sum, bulletin) => sum + bulletin.netAPayer, 0);
                chartData.push({
                    month: monthName.charAt(0).toUpperCase() + monthName.slice(1),
                    amount: Math.round(monthlyPayroll)
                });
            }
            res.json(chartData);
        }
        catch (error) {
            res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
    async getUpcomingPayments(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            // Get bulletins that are not fully paid
            const unpaidBulletins = await prisma.bulletin.findMany({
                where: {
                    employe: { entrepriseId },
                    statut: { not: 'PAYE' }
                },
                include: {
                    employe: true,
                    paiements: true
                },
                orderBy: { createdAt: 'asc' },
                take: 5
            });
            // Calculate upcoming payments based on unpaid bulletins
            const upcomingPayments = unpaidBulletins.map((bulletin, index) => {
                const totalPaid = bulletin.paiements.reduce((sum, payment) => sum + payment.montant, 0);
                const remainingAmount = bulletin.netAPayer - totalPaid;
                const paymentDate = new Date();
                paymentDate.setDate(paymentDate.getDate() + (index + 1) * 7); // Weekly payments
                return {
                    id: `bulletin-${bulletin.id}`,
                    employeeName: bulletin.employe.nomComplet,
                    amount: remainingAmount,
                    dueDate: paymentDate.toISOString().split('T')[0],
                    status: bulletin.statut === 'EN_ATTENTE' ? 'En attente' :
                        bulletin.statut === 'PARTIEL' ? 'Partiellement payé' : 'Planifié'
                };
            });
            res.json(upcomingPayments);
        }
        catch (error) {
            res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
}
//# sourceMappingURL=DashboardController.js.map