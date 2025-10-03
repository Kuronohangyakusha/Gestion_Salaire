import { PointageRepository } from '../repository/PointageRepository.js';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
export class PointageService {
    repository = new PointageRepository();
    async getAll() {
        return this.repository.findAll();
    }
    async getById(id) {
        return this.repository.findById(id);
    }
    async create(data) {
        // Verify that the employee belongs to the specified entreprise
        const employee = await prisma.employe.findUnique({
            where: { id: data.employeId },
            select: { entrepriseId: true, actif: true }
        });
        if (!employee) {
            throw new Error('Employé non trouvé');
        }
        if (!employee.actif) {
            throw new Error('Employé inactif');
        }
        if (employee.entrepriseId !== data.entrepriseId) {
            throw new Error('Employé n\'appartient pas à cette entreprise');
        }
        // Check if employee already has attendance for today
        const today = new Date();
        const existingAttendance = await this.repository.checkTodayAttendance(data.employeId, today);
        if (existingAttendance) {
            // Update existing attendance with departure time
            return this.repository.update(existingAttendance.id, {
                heureDepart: new Date(),
                statut: this.determineStatus(existingAttendance.heureArrivee, new Date())
            });
        }
        else {
            // Create new attendance record
            const arrivalTime = new Date();
            const status = this.determineArrivalStatus(arrivalTime);
            return this.repository.create({
                ...data,
                heureArrivee: arrivalTime,
                statut: status
            });
        }
    }
    async update(id, data) {
        return this.repository.update(id, data);
    }
    async delete(id) {
        return this.repository.delete(id);
    }
    async getByEmploye(employeId) {
        return this.repository.findByEmploye(employeId);
    }
    async getByEntreprise(entrepriseId) {
        return this.repository.findByEntreprise(entrepriseId);
    }
    async getByDateRange(entrepriseId, startDate, endDate) {
        return this.repository.findByDateRange(entrepriseId, startDate, endDate);
    }
    async checkTodayAttendance(employeId) {
        return this.repository.checkTodayAttendance(employeId, new Date());
    }
    async markAbsent(employeId, entrepriseId, date = new Date()) {
        return this.repository.create({
            employeId,
            entrepriseId,
            date,
            statut: 'ABSENT',
            heureArrivee: null,
            heureDepart: null,
            qrCode: null
        });
    }
    determineArrivalStatus(arrivalTime) {
        // Define work start time (e.g., 8:00 AM)
        const workStartHour = 8;
        const workStartMinute = 0;
        const arrivalHour = arrivalTime.getHours();
        const arrivalMinute = arrivalTime.getMinutes();
        const arrivalMinutes = arrivalHour * 60 + arrivalMinute;
        const workStartMinutes = workStartHour * 60 + workStartMinute;
        // If arrival is after 8:30 AM, consider it as late
        const gracePeriodMinutes = 30;
        return arrivalMinutes <= workStartMinutes + gracePeriodMinutes ? 'PRESENT' : 'RETARD';
    }
    determineStatus(arrivalTime, departureTime) {
        if (!arrivalTime)
            return 'ABSENT';
        const arrivalStatus = this.determineArrivalStatus(arrivalTime);
        return arrivalStatus;
    }
    async generateQRCode(employeId) {
        // Generate a QR code containing employee ID and timestamp
        const timestamp = Date.now();
        const qrData = JSON.stringify({
            employeId,
            timestamp,
            type: 'attendance'
        });
        // In a real implementation, you might want to encrypt this data
        return qrData;
    }
    async validateQRCode(qrData) {
        try {
            console.log('Validating QR code:', qrData);
            const parsed = JSON.parse(qrData);
            console.log('Parsed QR data:', parsed);
            // Vérifier que c'est bien un QR code de pointage
            if (parsed.type !== 'attendance' || !parsed.employeId) {
                console.log('Invalid QR code format');
                return { employeId: 0, valid: false };
            }
            // Vérifier que l'employé existe toujours et est actif
            const employee = await prisma.employe.findUnique({
                where: { id: parsed.employeId },
                select: { actif: true }
            });
            if (!employee || !employee.actif) {
                console.log('Employee not found or inactive');
                return { employeId: parsed.employeId, valid: false };
            }
            console.log('QR code valid for employee:', parsed.employeId);
            return { employeId: parsed.employeId, valid: true };
        }
        catch (error) {
            console.error('Error parsing QR code:', error);
            return { employeId: 0, valid: false };
        }
    }
    async markAbsentsForDate(entrepriseId, date = new Date()) {
        // Get all active employees for this entreprise
        const employees = await prisma.employe.findMany({
            where: {
                entrepriseId,
                actif: true
            }
        });
        // For each employee, check if they have attendance for today
        for (const employee of employees) {
            const existingAttendance = await this.checkTodayAttendance(employee.id);
            // If no attendance record exists, mark as absent
            if (!existingAttendance) {
                await this.markAbsent(employee.id, entrepriseId, date);
            }
        }
    }
    async getMonthlyAttendanceStats(employeId, year, month) {
        // Calculate days in month
        const daysInMonth = new Date(year, month, 0).getDate();
        // Get all attendances for this month
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, daysInMonth);
        const attendances = await this.repository.findByDateRange(employeId, startDate, endDate);
        const presentDays = attendances.filter(att => att.statut === 'PRESENT').length;
        const lateDays = attendances.filter(att => att.statut === 'RETARD').length;
        const absentDays = daysInMonth - presentDays - lateDays;
        return {
            totalDays: daysInMonth,
            presentDays,
            absentDays,
            lateDays
        };
    }
}
//# sourceMappingURL=PointageService.js.map