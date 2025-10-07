import { PointageService } from '../services/PointageService.js';
import { io } from '../index.js';
export class PointageController {
    service = new PointageService();
    async getAll(req, res) {
        try {
            const pointages = await this.service.getAll();
            res.json(pointages);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getById(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const pointage = await this.service.getById(id);
            if (!pointage) {
                return res.status(404).json({ error: 'Pointage not found' });
            }
            res.json(pointage);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async create(req, res) {
        try {
            const data = req.body;
            const pointage = await this.service.create(data);
            // Emit WebSocket event to notify clients
            io.to(`enterprise-${data.entrepriseId}`).emit('attendance-updated', {
                type: 'created',
                pointage: pointage
            });
            res.status(201).json(pointage);
        }
        catch (error) {
            console.error('Error creating pointage:', error);
            res.status(500).json({ error: error.message || 'Internal server error' });
        }
    }
    async update(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            const data = req.body;
            const pointage = await this.service.update(id, data);
            res.json(pointage);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async delete(req, res) {
        try {
            const idStr = req.params.id;
            if (!idStr) {
                return res.status(400).json({ error: 'ID is required' });
            }
            const id = parseInt(idStr);
            await this.service.delete(id);
            res.status(204).send();
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getByEmploye(req, res) {
        try {
            const employeIdStr = req.params.employeId;
            if (!employeIdStr) {
                return res.status(400).json({ error: 'Employe ID is required' });
            }
            const employeId = parseInt(employeIdStr);
            const pointages = await this.service.getByEmploye(employeId);
            res.json(pointages);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getByEntreprise(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 5;
            const result = await this.service.getByEntreprisePaginated(entrepriseId, page, limit);
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async checkTodayAttendance(req, res) {
        try {
            const employeIdStr = req.params.employeId;
            if (!employeIdStr) {
                return res.status(400).json({ error: 'Employe ID is required' });
            }
            const employeId = parseInt(employeIdStr);
            const attendance = await this.service.checkTodayAttendance(employeId);
            res.json(attendance);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async markAbsent(req, res) {
        try {
            const { employeId, entrepriseId, date } = req.body;
            if (!employeId || !entrepriseId) {
                return res.status(400).json({ error: 'Employe ID and Entreprise ID are required' });
            }
            const pointage = await this.service.markAbsent(employeId, entrepriseId, date ? new Date(date) : undefined);
            res.status(201).json(pointage);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async generateQRCode(req, res) {
        try {
            const employeIdStr = req.params.employeId;
            if (!employeIdStr) {
                return res.status(400).json({ error: 'Employe ID is required' });
            }
            const employeId = parseInt(employeIdStr);
            const qrCode = await this.service.generateQRCode(employeId);
            res.json({ qrCode });
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async validateQRCode(req, res) {
        try {
            const { qrData } = req.body;
            if (!qrData) {
                return res.status(400).json({ error: 'QR data is required' });
            }
            const result = await this.service.validateQRCode(qrData);
            res.json(result);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async markAbsentsForToday(req, res) {
        try {
            const entrepriseIdStr = req.params.entrepriseId;
            if (!entrepriseIdStr) {
                return res.status(400).json({ error: 'Entreprise ID is required' });
            }
            const entrepriseId = parseInt(entrepriseIdStr);
            await this.service.markAbsentsForDate(entrepriseId);
            res.json({ message: 'Absents marked successfully' });
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getMonthlyStats(req, res) {
        try {
            const employeIdStr = req.params.employeId;
            const yearStr = req.params.year;
            const monthStr = req.params.month;
            if (!employeIdStr || !yearStr || !monthStr) {
                return res.status(400).json({ error: 'Employe ID, year and month are required' });
            }
            const employeId = parseInt(employeIdStr);
            const year = parseInt(yearStr);
            const month = parseInt(monthStr);
            const stats = await this.service.getMonthlyAttendanceStats(employeId, year, month);
            res.json(stats);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
//# sourceMappingURL=PointageController.js.map