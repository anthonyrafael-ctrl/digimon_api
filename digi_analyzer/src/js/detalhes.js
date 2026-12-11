const parametros = new URLSearchParams(window.location.search);

let idAtual = Number(parametros.get("id"));

if (!idAtual || idAtual < 1) {
    idAtual = 1;
}

const carregando = document.getElementById("carregando");
const mensagem = document.getElementById("mensagem");
const listaHabilidades = document.getElementById("lista-habilidades");

let carregamentoAtual = 0;

async function carregarDetalhes(id) {

    const identificador = ++carregamentoAtual;

    carregando.style.display = "block";
    mensagem.textContent = "";

    try {

        const digimon = await buscarDigimon(id);

        if (identificador !== carregamentoAtual) {
            return;
        }

        if (digimon === null) {
            mensagem.textContent = "Digimon não encontrado.";
        } else {
            mostrarDetalhes(digimon);
        }

    } catch (erro) {

        if (identificador !== carregamentoAtual) {
            return;
        }

        mensagem.textContent = "Erro ao conectar com a Digi API. Tente novamente.";
        console.log("Erro:", erro);
    }

    carregando.style.display = "none";
}

function mostrarDetalhes(digimon) {

    idAtual = digimon.id;

    document.title = digimon.name + " | Allyciana DigiAnalyzer";
    history.replaceState(null, "", "detalhes.html?id=" + digimon.id);

    document.getElementById("detalhe-id").textContent = "#" + digimon.id;
    document.getElementById("detalhe-nome").textContent = digimon.name;

    const imagem = document.getElementById("detalhe-imagem");
    imagem.src = pegarImagem(digimon);
    imagem.alt = "Foto do " + digimon.name;

    document.getElementById("detalhe-descricao").textContent = pegarDescricao(digimon);
    document.getElementById("detalhe-tipo").textContent = pegarTexto(digimon.types, "type");
    document.getElementById("detalhe-areas").textContent = pegarTexto(digimon.fields, "field");
    document.getElementById("detalhe-nivel").textContent = pegarTexto(digimon.levels, "level");
    document.getElementById("detalhe-atributo").textContent = pegarTexto(digimon.attributes, "attribute");
    document.getElementById("detalhe-release").textContent = digimon.releaseDate || "Desconhecido";

    listaHabilidades.innerHTML = "";

    if (!digimon.skills || digimon.skills.length === 0) {
        listaHabilidades.innerHTML = "<li>Nenhuma habilidade cadastrada.</li>";
    } else {
        digimon.skills.forEach(habilidade => {

            const item = document.createElement("li");

            const nome = document.createElement("h4");
            nome.textContent = habilidade.skill;

            const descricao = document.createElement("p");
            descricao.textContent = habilidade.description || "Sem descrição disponível.";

            item.appendChild(nome);
            item.appendChild(descricao);

            listaHabilidades.appendChild(item);
        });
    }

    const detalhes = document.getElementById("detalhes");
    detalhes.classList.remove("aparecer");
    void detalhes.offsetWidth;
    detalhes.classList.add("aparecer");
}

document.getElementById("proximo-btn").addEventListener("click", function() {
    idAtual++;
    carregarDetalhes(idAtual);
});

document.getElementById("anterior-btn").addEventListener("click", function() {
    if (idAtual > 1) {
        idAtual--;
        carregarDetalhes(idAtual);
    }
});

carregarDetalhes(idAtual);
