const sql = require("../config/db.js");
const PDFDocument = require('pdfkit');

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

exports.exportCSV = (req, res) => {
    getIncidentsForReport((err, incidents) => {
        if (err) return res.status(500).send({ message: "Error obteniendo datos." });

        let csv = "ID,Titulo,Descripcion,Estado,Prioridad,Usuario,Email,Area,Categoria,Fecha\n";

        incidents.forEach(i => {
            const date = new Date(i.created_at).toLocaleDateString();
            // Escapar comillas dobles y manejar comas en campos de texto
            const desc = i.description ? `"${i.description.replace(/"/g, '""')}"` : "";
            const title = i.title ? `"${i.title.replace(/"/g, '""')}"` : "";

            csv += `${i.id},${title},${desc},${i.status},${i.priority},"${i.user_name}","${i.user_email}",${i.department_name || ''},${i.category_name || ''},${date}\n`;
        });

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', 'attachment; filename="reporte_incidencias.csv"');
        res.send(csv);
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
