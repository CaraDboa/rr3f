console.log("DB no main:", window.db);

// =============== CONFIGURAÇÕES ===============
const SENHA_PROF = "1234";

// ============ ABRIR TURMA =========== //
function abrirTurma(nomeArquivo) {
    window.location.href = nomeArquivo;
}

// ============ LOGIN =============== //
function fazerLogin() {
    const usuario = document.getElementById('usuario').value;
    const senha = document.getElementById('senha').value;

    if (usuario === 'admin' && senha === '1234') {
        window.location.href = "menu.html";
    } else {
        alert("Usuário ou senha incorretos!");
    }
}

// =========================================================
// ===============   INÍCIO DO SISTEMA   ===================
// =========================================================
document.addEventListener("DOMContentLoaded", () => {

    let modoProfessor = false;
    let corSelecionada = null;

    const celulas = document.querySelectorAll(".editavel");
    const botoesPainel = document.querySelectorAll(".painel-botoes button");
    const mensagem = document.getElementById("mensagem");

    // ==================== SENHA ======================
    const senha = prompt("Digite a senha para editar (ou Cancelar para modo aluno):");

    if (senha === SENHA_PROF) {
        modoProfessor = true;
        if (mensagem) mensagem.innerText = "Modo Edição (PROFESSOR)";
        botoesPainel.forEach(b => b.disabled = false);
    } else {
        modoProfessor = false;
        if (mensagem) mensagem.innerText = "Modo Visualização (ALUNO)";
        botoesPainel.forEach(b => b.disabled = true);
    }

    // ==================== CONECTAR Firebase ======================
    const turmaid = document.body.dataset.turma || "padrao";
    const dbbase = window.db.ref("horarios/" + turmaid);

    // ==================== CARREGAR DADOS DO FIREBASE ======================
    dbbase.on("value", snap => {
        const data = snap.val();
        if (!data) return;

        celulas.forEach(cell => {
            const id = cell.dataset.id;
            if (!id) return;

            if (data[id]) {
                const dado = data[id];

                cell.textContent = dado.texto || "";
                cell.style.backgroundColor = dado.bg || "";
                cell.style.color = dado.txt || "";
            }
        });
    });

    // ==================== SELECIONAR COR ======================
    botoesPainel.forEach(btn => {
        btn.addEventListener("click", () => {
            if (!modoProfessor) return;
            corSelecionada = btn.getAttribute("data-cor");
        });
    });

    // ==================== PINTAR CÉLULAS (Firebase) ======================
    celulas.forEach(cell => {
        cell.addEventListener("click", () => {
            if (!modoProfessor) return;
            if (!corSelecionada) return;

            const id = cell.dataset.id;
            let bg = "";
            let txt = "";

            if (corSelecionada === "vermelho") {
                bg = "#ff6b6b";
                txt = "white";
            }
            else if (corSelecionada === "amarelo") {
                bg = "#ffe66d";
                txt = "black";
            }
            else if (corSelecionada === "nenhum") {
                bg = "";
                txt = "";
            }

            // salva no firebase
            dbbase.child(id).update({ bg: bg, txt: txt });

        });
    });

    // ==================== EDITAR TEXTO (Firebase) ======================
    celulas.forEach(cell => {
        cell.addEventListener("dblclick", () => {

            if (!modoProfessor) return;

            const id = cell.dataset.id;
            const original = cell.textContent;

            const input = document.createElement("input");
            input.type = "text";
            input.value = original;
            input.style.width = "100%";

            cell.textContent = "";
            cell.appendChild(input);
            input.focus();

            input.addEventListener("blur", () => {
                const novoTexto = input.value;

                dbbase.child(id).update({
                    texto: novoTexto
                });

                cell.textContent = novoTexto;
            });

            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") input.blur();
            });

        });
    });

    // ==================== BLOQUEAR ALUNO ======================
    if (!modoProfessor) {
        celulas.forEach(cell => {
            cell.style.pointerEvents = "none";
        });
    }

});