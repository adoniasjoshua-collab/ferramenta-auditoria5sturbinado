const exportButton = document.querySelector("[data-export-report]");
// [MODIFICADO] O alvo da exportação agora é a área específica do relatório.
const reportContent = document.querySelector(".report-content");

exportButton?.addEventListener("click", async () => {
    if (!reportContent) return;
 
    const jsPdfNamespace = window.jspdf;
    const { jsPDF } = jsPdfNamespace || {};

    if (typeof html2canvas !== "function" || typeof jsPDF !== "function") {
        console.warn("Bibliotecas html2canvas e jsPDF não foram carregadas.");
        return;
    }

    exportButton.disabled = true;
    exportButton.textContent = "Gerando PDF...";

    try {
        // [MODIFICADO] Captura apenas o conteúdo do relatório.
        const canvas = await html2canvas(reportContent, { scale: 2, useCORS: true });
        const imageData = canvas.toDataURL("image/png", 1);
        const pdf = new jsPDF("p", "mm", "a4");
        const { width: pageWidth, height: pageHeight } = pdf.internal.pageSize;
        const imgProps = pdf.getImageProperties(imageData);
        const ratio = Math.min((pageWidth - 20) / imgProps.width, (pageHeight - 20) / imgProps.height);
        pdf.addImage(imageData, "PNG", 10, 10, imgProps.width * ratio, imgProps.height * ratio, undefined, "FAST");
        pdf.save("relatorio-auditoria-5s.pdf");

        // [NOVO] Feedback visual para o usuário.
        alert("✅ Relatório PDF gerado com sucesso!");
    } catch (error) {
        console.error("Falha ao gerar PDF", error);
        alert("Ocorreu um erro ao gerar o PDF. Tente novamente.");
    } finally {
        exportButton.disabled = false;
        exportButton.textContent = "Exportar Relatório (PDF)";
    }
});
