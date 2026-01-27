const sql = require("../config/db.js");
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// Helper para obtener incidencias con detalles (para exportar)
const getIncidentsForReport = (callback) => {
    const query = `
        SELECT i.id, i.title, i.description, i.status, i.priority, i.created_at, 
               u.name as user_name, u.email as user_email,
               d.name as department_name, c.name as category_name
        FROM incidents i
        LEFT JOIN users u ON i.user_id = u.id
        LEFT JOIN departments d ON i.department_id = d.id
        LEFT JOIN categories c ON i.category_id = c.id
        ORDER BY i.created_at DESC
    `;
    sql.query(query, (err, data) => callback(err, data));
};

exports.exportExcel = (req, res) => {
    getIncidentsForReport(async (err, incidents) => {
        if (err) return res.status(500).send({ message: "Error obteniendo datos." });

        // Crear Libro y Hoja
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Incidencias');

        // Definir Columnas
        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Título', key: 'title', width: 30 },
            { header: 'Descripción', key: 'description', width: 50 },
            { header: 'Estado', key: 'status', width: 15 },
            { header: 'Prioridad', key: 'priority', width: 15 },
            { header: 'Usuario', key: 'user_name', width: 25 },
            { header: 'Email', key: 'user_email', width: 30 },
            { header: 'Área', key: 'department_name', width: 20 },
            { header: 'Categoría', key: 'category_name', width: 20 },
            { header: 'Fecha', key: 'created_at', width: 15 },
        ];

        // Estilo Header (Negrita y borde)
        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).commit();

        // Agregar Filas
        incidents.forEach(i => {
            worksheet.addRow({
                id: i.id,
                title: i.title,
                description: i.description,
                status: i.status,
                priority: i.priority,
                user_name: i.user_name,
                user_email: i.user_email,
                department_name: i.department_name,
                category_name: i.category_name,
                created_at: new Date(i.created_at).toLocaleDateString()
            });
        });

        // Configurar Respuesta
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=" + "reporte_incidencias.xlsx"
        );

        // Escribir a la respuesta
        await workbook.xlsx.write(res);
        res.end();
    });
};

exports.exportPDF = (req, res) => {
    getIncidentsForReport((err, incidents) => {
        if (err) return res.status(500).send({ message: "Error obteniendo datos." });

        const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });

        res.header('Content-Type', 'application/pdf');
        res.header('Content-Disposition', 'attachment; filename="reporte_incidencias.pdf"');

        doc.pipe(res);

        // Header
        doc.fontSize(20).text('SIRSI - Reporte General de Incidencias', { align: 'center' });
        doc.fontSize(12).text(`Fecha de emisión: ${new Date().toLocaleDateString()}`, { align: 'center' });
        doc.moveDown();

        // Table Header logic (Simple)
        const tableTop = 100;
        let y = tableTop;

        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('ID', 30, y);
        doc.text('Título', 60, y);
        doc.text('Estado', 250, y);
        doc.text('Prioridad', 320, y);
        doc.text('Área', 400, y);
        doc.text('Usuario', 500, y);
        doc.text('Fecha', 650, y);

        // Line under header
        doc.moveTo(30, y + 15).lineTo(800, y + 15).stroke();

        y += 25;
        doc.font('Helvetica').fontSize(9);

        incidents.forEach(i => {
            if (y > 550) { // New page if near bottom
                doc.addPage({ layout: 'landscape' });
                y = 50;
            }

            doc.text(i.id.toString(), 30, y);
            doc.text(i.title.substring(0, 35) + (i.title.length > 35 ? '...' : ''), 60, y);
            doc.text(i.status, 250, y);
            doc.text(i.priority, 320, y);
            doc.text(i.department_name || '-', 400, y);
            doc.text(i.user_name || 'N/A', 500, y);
            doc.text(new Date(i.created_at).toLocaleDateString(), 650, y);

            y += 20;
        });

        doc.end();
    });
};
