const cards = document.getElementById("cards");
const ordenacao = document.getElementById("ordenacao-digimon");
const filtroNivel = document.getElementById("filtro-nivel");
const filtroAtributo = document.getElementById("filtro-atributo");
const filtroTipo = document.getElementById("filtro-tipo");
const carregando = document.getElementById("carregando");
const textoPagina = document.getElementById("texto-pagina");

let paginaAtual = 0;
const quantidadePorPagina = 9;
let totalPaginas = 1;
let totalDigimons = 1400;
let digimonsDaPagina = [];
let listaAtual = 0;

const ordemNiveis = ["Baby I", "Baby II", "Child", "Adult", "Perfect", "Ultimate", "Armor", "Hybrid", "Unknown"];

async function carregarDigimons() {

    const identificador = ++listaAtual;

    cards.innerHTML = "";
    carregando.style.display = "block";

    try {

        const dados = await buscarLista(paginaAtual, quantidadePorPagina, filtroNivel.value, filtroAtributo.value, "");

        let detalhes = [];

        if (dados && dados.content && dados.content.length > 0) {

            totalPaginas = dados.pageable.totalPages;

            if (filtroNivel.value === "" && filtroAtributo.value === "") {
                totalDigimons = dados.pageable.totalElements;
            }

            detalhes = await Promise.all(
                dados.content.map(digimon => buscarDigimon(digimon.id))
            );

        } else {
            totalPaginas = 1;
        }

        if (identificador !== listaAtual) {
            return;
        }

        digimonsDaPagina = detalhes.filter(digimon => digimon !== null);

        preencherTipos();
        mostrarCards();

    } catch (erro) {

        if (identificador !== listaAtual) {
            return;
        }

        cards.innerHTML = "<p class='aviso'>Erro ao carregar os Digimons. Tente novamente.</p>";
        console.log("Erro:", erro);
    }

    textoPagina.textContent = `Página ${paginaAtual + 1} de ${totalPaginas}`;
    carregando.style.display = "none";
}

function mostrarCards() {

    cards.innerHTML = "";

    let digimons = [...digimonsDaPagina];

    if (filtroTipo.value !== "") {
        digimons = digimons.filter(digimon =>
            pegarTexto(digimon.types, "type").includes(filtroTipo.value)
        );
    }

    if (ordenacao.value === "nome") {
        digimons.sort((a, b) =>
            a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
        );
    }

    else if (ordenacao.value === "id") {
        digimons.sort((a, b) => Number(a.id) - Number(b.id));
    }

    else if (ordenacao.value === "nivel") {
        digimons.sort((a, b) => pegarOrdemNivel(a) - pegarOrdemNivel(b));
    }

    else if (ordenacao.value === "release") {
        digimons.sort((a, b) => pegarAno(a) - pegarAno(b));
    }

    if (digimons.length === 0) {
        cards.innerHTML = "<p class='aviso'>Nenhum Digimon encontrado.</p>";
        return;
    }

    digimons.forEach(digimon => {

        const card = document.createElement("a");

        card.classList.add("card");
        card.href = "detalhes.html?id=" + digimon.id;

        card.innerHTML = `
            <img src="${pegarImagem(digimon)}" alt="${digimon.name}">
            <h2>${digimon.name}</h2>
            <p>ID: ${digimon.id}</p>
            <span>${pegarTexto(digimon.levels, "level")}</span>
        `;

        cards.appendChild(card);
    });
}

function pegarOrdemNivel(digimon) {
    const posicao = ordemNiveis.indexOf(pegarTexto(digimon.levels, "level").split(", ")[0]);

    if (posicao === -1) {
        return ordemNiveis.length;
    }

    return posicao;
}

function pegarAno(digimon) {
    const ano = parseInt(digimon.releaseDate);

    if (isNaN(ano)) {
        return 9999;
    }

    return ano;
}

function preencherTipos() {

    const selecionado = filtroTipo.value;
    const tipos = [];

    digimonsDaPagina.forEach(digimon => {
        if (digimon.types) {
            digimon.types.forEach(item => {
                if (!tipos.includes(item.type)) {
                    tipos.push(item.type);
                }
            });
        }
    });

    tipos.sort();

    filtroTipo.innerHTML = "<option value=''>Todos</option>";

    tipos.forEach(tipo => {
        const opcao = document.createElement("option");
        opcao.value = tipo;
        opcao.textContent = tipo;
        filtroTipo.appendChild(opcao);
    });

    if (tipos.includes(selecionado)) {
        filtroTipo.value = selecionado;
    }
}

document.getElementById("next-btn").addEventListener("click", function() {
    if (paginaAtual < totalPaginas - 1) {
        paginaAtual++;
        carregarDigimons();
    }
});

document.getElementById("prev-btn").addEventListener("click", function() {
    if (paginaAtual > 0) {
        paginaAtual--;
        carregarDigimons();
    }
});

ordenacao.addEventListener("change", function() {
    mostrarCards();
});

filtroTipo.addEventListener("change", function() {
    mostrarCards();
});

filtroNivel.addEventListener("change", function() {
    paginaAtual = 0;
    carregarDigimons();
});

filtroAtributo.addEventListener("change", function() {
    paginaAtual = 0;
    carregarDigimons();
});

const formulario = document.getElementById("form-pesquisa");
const campoPesquisa = document.getElementById("busca-digimon");
const resultado = document.getElementById("resultado-pesquisa");

let pesquisaAtual = 0;

async function pesquisarDigimon(valor, textoCarregando) {

    const identificador = ++pesquisaAtual;

    resultado.innerHTML = `<p>${textoCarregando}</p>`;

    try {

        const dados = await buscarPorNomeOuId(valor);

        if (identificador !== pesquisaAtual) {
            return;
        }

        if (dados === null) {
            resultado.innerHTML = "";

            const mensagem = document.createElement("p");
            mensagem.classList.add("aviso");
            mensagem.textContent = "Digimon não encontrado. Verifique o nome ou ID.";

            resultado.appendChild(mensagem);
            return;
        }

        mostrarDigimon(dados);

    } catch (erro) {

        if (identificador !== pesquisaAtual) {
            return;
        }

        resultado.innerHTML = "<p class='aviso'>Erro ao conectar com a Digi API. Tente novamente.</p>";
        console.log("Erro:", erro);
    }
}

formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    const pesquisa = campoPesquisa.value.trim();

    if (pesquisa === "") {
        resultado.textContent = "Digite um nome ou ID.";
        return;
    }

    pesquisarDigimon(pesquisa, "Carregando Digimon...");
});

function mostrarDigimon(digimon) {

    resultado.innerHTML = "";

    const cartao = document.createElement("a");

    cartao.classList.add("card", "card-resultado");
    cartao.href = "detalhes.html?id=" + digimon.id;

    const nome = document.createElement("h2");
    nome.textContent = digimon.name;

    const id = document.createElement("p");
    id.textContent = "ID: " + digimon.id;

    const imagem = document.createElement("img");
    imagem.src = pegarImagem(digimon);
    imagem.alt = digimon.name;

    const info = document.createElement("p");
    info.textContent = pegarTexto(digimon.levels, "level") + " | " + pegarTexto(digimon.attributes, "attribute");

    const detalhes = document.createElement("span");
    detalhes.textContent = "Ver detalhes";

    cartao.appendChild(nome);
    cartao.appendChild(id);
    cartao.appendChild(imagem);
    cartao.appendChild(info);
    cartao.appendChild(detalhes);

    resultado.appendChild(cartao);
}

// DIGIMON DO DIA
document.getElementById("dia-btn").addEventListener("click", function() {

    const hoje = new Date();
    const numero = hoje.getFullYear() * 400 + (hoje.getMonth() + 1) * 31 + hoje.getDate();

    pesquisarDigimon((numero % totalDigimons) + 1, "Buscando o Digimon do dia...");
});

document.getElementById("surpresa-btn").addEventListener("click", function() {

    const numero = Math.floor(Math.random() * totalDigimons) + 1;

    pesquisarDigimon(numero, "Escolhendo seu Digimon...");
});

carregarDigimons();
