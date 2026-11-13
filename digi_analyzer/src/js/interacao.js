const cards = document.getElementById("cards");

let paginaAtual = 0;
const quantidadePorPagina = 9;

const ordenacao = document.getElementById("ordenacao-digimon");

function carregarDigimons() {
    cards.innerHTML = "";
    fetch(`https://digi-api.com/api/v1/digimon?page=${paginaAtual}&pageSize=${quantidadePorPagina}`)
        .then(resposta => resposta.json())
        .then(dados => {

            let digimons = [...dados.content];

            // Ordenar por nome de A até Z
            if (ordenacao.value === "nome") {
                digimons.sort((a, b) =>
                    a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" })
                );
            }

            // Ordenar por ID do menor para o maior
            else if (ordenacao.value === "id") {
                digimons.sort((a, b) => Number(a.id) - Number(b.id));
            }

            digimons.forEach(digimon => {

                const card = document.createElement("div");

                card.classList.add("card");

                card.innerHTML = `
                    <img src="${digimon.image}" alt="${digimon.name}">
                    <h2>${digimon.name}</h2>
                    <p>ID: ${digimon.id}</p>
                `;

                cards.appendChild(card);
            });

        })
        .catch(erro => {
            console.log("Erro:", erro);
        });}

document.getElementById("next-btn").addEventListener("click", function() {
    paginaAtual++;
    carregarDigimons();
});

document.getElementById("prev-btn").addEventListener("click", function() {
    if (paginaAtual > 0) {
        paginaAtual--;
        carregarDigimons();
    }
});

const formulario = document.getElementById("form-pesquisa");
const campoPesquisa = document.getElementById("busca-digimon");
const resultado = document.getElementById("resultado-pesquisa");

const API = "https://digi-api.com/api/v1/digimon/";

let pesquisaAtual = 0;

formulario.addEventListener("submit", async function(event) {

    event.preventDefault();

    const pesquisa = campoPesquisa.value.trim().replace(/\s+/g, "").toLowerCase();

    if (pesquisa === "") {
        resultado.textContent = "Digite um nome ou ID.";
        return;
    }

    const identificador = ++pesquisaAtual;

    resultado.innerHTML = "<p>Carregando Digimon...</p>";

    try {

        const resposta = await fetch(
            API + encodeURIComponent(pesquisa)
        );

        if (!resposta.ok) {
            throw new Error("Digimon não encontrado.");
        }

        const dados = await resposta.json();

         if (identificador !== pesquisaAtual) {
            return;
        }

        mostrarDigimon(dados);

    } catch (erro) {

        if (identificador !== pesquisaAtual) {
            return;
        }

        resultado.innerHTML = "";

        const mensagem = document.createElement("p");

        mensagem.textContent =
            "Digimon não encontrado. Verifique o nome ou ID.";

        resultado.appendChild(mensagem);

        console.log("Erro:", erro);
    }

});

function mostrarDigimon(digimon) {

    resultado.innerHTML = "";

    const cartao = document.createElement("div");

    cartao.classList.add("card", "card-resultado");

    const nome = document.createElement("h2");
    nome.textContent = digimon.name;

    const id = document.createElement("p");
    id.textContent = "ID: " + digimon.id;

    cartao.appendChild(nome);
    cartao.appendChild(id);

    // Imagem
    if (digimon.images && digimon.images.length > 0) {

        const imagem = document.createElement("img");

        imagem.src = digimon.images[0].href;
        imagem.alt = digimon.name;

        cartao.appendChild(imagem);
    }

    resultado.appendChild(cartao);
}
carregarDigimons();

ordenacao.addEventListener("change", function() {
    carregarDigimons();
});
// DIGIMON DO DIA
document.getElementById("surpresa-btn").addEventListener("click", async function() {

    const resultado = document.getElementById("resultado-pesquisa");

    resultado.innerHTML = "<p>Escolhendo seu Digimon...</p>";

    try {

        const resposta = await fetch(
            "https://digi-api.com/api/v1/digimon?page=0&pageSize=1488"
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar a API.");
        }

        const dados = await resposta.json();

        const indice = Math.floor(Math.random() * dados.content.length);

        const digimon = dados.content[indice];

        mostrarDigimon(digimon);

    } catch (erro) {

        resultado.innerHTML = "<p>Não foi possível escolher um Digimon.</p>";

        console.log(erro);
    }
});