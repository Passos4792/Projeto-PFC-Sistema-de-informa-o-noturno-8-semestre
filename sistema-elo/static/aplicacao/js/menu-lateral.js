const botaoMenu = document.getElementById("alternar-menu");
const menuPrincipal = document.getElementById("menu-principal");

if (botaoMenu) {
    // Até 800px o menu vira uma gaveta: fechada por padrão, abre pelo botão de menu.
    const telaPequena = window.matchMedia("(max-width: 800px)");
    const corpo = document.body;
    const gavetaAberta = () => corpo.classList.contains("menu-movel-aberto");

    const atualizarMenu = () => {
        if (telaPequena.matches) {
            botaoMenu.setAttribute("aria-label", gavetaAberta() ? "Fechar menu" : "Abrir menu");
            botaoMenu.setAttribute("aria-expanded", String(gavetaAberta()));
            if (menuPrincipal) menuPrincipal.inert = !gavetaAberta();
            return;
        }
        const minimizado = corpo.classList.contains("menu-minimizado");
        botaoMenu.setAttribute("aria-label", minimizado ? "Expandir menu" : "Minimizar menu");
        botaoMenu.setAttribute("aria-expanded", String(!minimizado));
        if (menuPrincipal) menuPrincipal.inert = false;
    };

    const fecharGaveta = (devolverFoco) => {
        if (!gavetaAberta()) return;
        corpo.classList.remove("menu-movel-aberto");
        atualizarMenu();
        if (devolverFoco) botaoMenu.focus();
    };

    atualizarMenu();
    botaoMenu.addEventListener("click", () => {
        corpo.classList.toggle(telaPequena.matches ? "menu-movel-aberto" : "menu-minimizado");
        atualizarMenu();
        if (telaPequena.matches && gavetaAberta() && menuPrincipal) {
            const primeiroLink = menuPrincipal.querySelector("a, button");
            if (primeiroLink) primeiroLink.focus();
        }
    });
    telaPequena.addEventListener("change", () => {
        corpo.classList.remove("menu-movel-aberto");
        atualizarMenu();
    });
    document.addEventListener("keydown", (evento) => {
        if (evento.key === "Escape" && telaPequena.matches) fecharGaveta(true);
    });
    document.addEventListener("click", (evento) => {
        if (!telaPequena.matches || !gavetaAberta()) return;
        if (botaoMenu.contains(evento.target) || (menuPrincipal && menuPrincipal.contains(evento.target))) return;
        fecharGaveta(false);
    });
}

// O link do título abre o cadastro. Apenas o botão de seta abre/fecha os perfis.
const botaoCadastros = document.querySelector('.menu-cadastros .alternar-cadastros');
const submenuCadastros = document.getElementById('submenu-cadastros');
if (botaoCadastros && submenuCadastros) {
    botaoCadastros.addEventListener('click', () => {
        const aberto = botaoCadastros.getAttribute('aria-expanded') === 'true';
        submenuCadastros.hidden = aberto;
        botaoCadastros.setAttribute('aria-expanded', String(!aberto));
        botaoCadastros.setAttribute('aria-label', aberto ? 'Mostrar tipos de usuário' : 'Ocultar tipos de usuário');
    });
}
