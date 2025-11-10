﻿﻿﻿﻿﻿const themeToggle = document.querySelector("[data-toggle-theme]");
const sectorSelect = document.querySelector("[data-sector-select]");
import { loadData } from "./dataLoader.js";

init();

// [CORRIGIDO] A função `renderPartnersBanner` foi movida para ser executada
// após o carregamento completo da página, garantindo que o formulário exista.
async function init() {
    await populateSectors();
    handleThemePreference();
    // [CORRIGIDO] Garante que o banner seja renderizado de forma confiável.
    // Se o DOM já estiver pronto, a função é chamada imediatamente.
    // Caso contrário, aguarda o evento 'DOMContentLoaded'.
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", renderPartnersBanner);
    } else {
        renderPartnersBanner();
    }
}

function handleThemePreference() {
    // [CORRIGIDO] A lista de temas foi atualizada para incluir 'dark', restaurando a funcionalidade de alternância.
    const THEMES = ["light", "smartlean", "dark"];
    const stored = localStorage.getItem("auditoria-theme");

    // Garante que o tema armazenado seja válido, caso contrário, usa o primeiro da lista.
    const currentTheme = THEMES.includes(stored) ? stored : THEMES[0];
    document.documentElement.dataset.theme = currentTheme;

    themeToggle?.addEventListener("click", () => {
        const currentThemeIndex = THEMES.indexOf(document.documentElement.dataset.theme);
        // Calcula o próximo tema na lista, voltando ao início se chegar ao fim.
        const nextThemeIndex = (currentThemeIndex + 1) % THEMES.length;
        const nextTheme = THEMES[nextThemeIndex];

        // Aplica o novo tema e salva a preferência.
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("auditoria-theme", nextTheme); // [SIMPLIFICADO] Lógica de salvamento direto.
    });
}

async function populateSectors() {
    if (!sectorSelect) return;
    try {
        const setores = await loadData("assets/data/ramos_atividade.json");
        setores.forEach((setor) => {
            const option = document.createElement("option");
            option.value = setor.id;
            option.textContent = setor.nome;
            sectorSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar ramos de atividade", error);
        const errorOption = document.createElement("option");
        errorOption.textContent = "Não foi possível carregar os setores";
        sectorSelect.appendChild(errorOption);
    }
}

document.querySelector("[data-welcome-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    sessionStorage.setItem("auditoria-contexto", JSON.stringify(data));
    window.location.href = "auditoria.html";
});

// [NOVO] Cria e insere o banner de parceiros na página inicial.
function renderPartnersBanner() {
    // [CORRIGIDO] A referência ao formulário foi movida para dentro da função
    // para garantir que ele seja encontrado após o carregamento completo da página.
    const form = document.querySelector("[data-welcome-form]");
    // O banner só deve aparecer na página inicial, onde o formulário existe.
    if (!form) return;

    const bannerContainer = document.createElement("div");
    bannerContainer.className = "partners-banner";
    // Estilos para centralizar o banner e adicionar um espaçamento.
    bannerContainer.style.textAlign = "center";
    bannerContainer.style.marginTop = "40px";

    // [NOVO] Transforma o banner em um link clicável.
    const bannerLink = document.createElement("a");
    bannerLink.href = "#"; // Defina o URL de destino aqui.
    bannerLink.title = "Visite nossos parceiros";
    bannerLink.target = "_blank"; // Abre em uma nova aba.

    const bannerImage = document.createElement("img");
    bannerImage.src = "assets/img/parceiros.png";
    bannerImage.alt = "Empresas Parceiras";
    bannerImage.style.maxWidth = "100%";
    bannerImage.style.height = "auto";

    bannerLink.appendChild(bannerImage);
    bannerContainer.appendChild(bannerLink);
    form.insertAdjacentElement("afterend", bannerContainer);
}
// ======================= [LOCAL-PATCH] =======================
// Persiste o campo "Local | Empresa auditada" para uso futuro.
(function () {
    // [LOCAL-PATCH]
    // O seletor foi ajustado para corresponder ao input existente com `name="area"`.
    const INPUT = document.querySelector('input[name="area"]');
    const START_BTN = document.querySelector('[data-welcome-form] button[type="submit"]');
    const LS_KEY = 'AUDIT_META_V1';

    function saveLocation(val) {
        const value = String(val || '').trim();
        // in-memory
        window.__APP_STATE__ = window.__APP_STATE__ || {};
        window.__APP_STATE__.location = value;

        // merge-safe persist
        let meta = {};
        try {
            meta = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
        } catch {}
        meta.location = value;
        try {
            localStorage.setItem(LS_KEY, JSON.stringify(meta));
        } catch {}

        // non-breaking URL reflection
        try {
            const url = new URL(location.href);
            url.searchParams.set('local', value);
            history.replaceState(null, '', url);
        } catch {}
    }

    if (INPUT && START_BTN) {
        START_BTN.addEventListener('click', () => saveLocation(INPUT.value), { capture: true });
        INPUT.addEventListener('change', () => saveLocation(INPUT.value));
    }
})();
