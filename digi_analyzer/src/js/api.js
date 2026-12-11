const API = "https://digi-api.com/api/v1/digimon";

async function buscarDigimon(valor) {
    const resposta = await fetch(API + "/" + encodeURIComponent(valor));

    if (!resposta.ok) {
        return null;
    }

    return await resposta.json();
}

async function buscarLista(pagina, quantidade, nivel, atributo, nome) {
    let url = `${API}?page=${pagina}&pageSize=${quantidade}`;

    if (nivel !== "") {
        url += "&level=" + encodeURIComponent(nivel);
    }

    if (atributo !== "") {
        url += "&attribute=" + encodeURIComponent(atributo);
    }

    if (nome !== "") {
        url += "&name=" + encodeURIComponent(nome);
    }

    const resposta = await fetch(url);

    if (!resposta.ok) {
        return null;
    }

    return await resposta.json();
}

async function buscarPorNomeOuId(valor) {
    let digimon = await buscarDigimon(valor);

    if (digimon === null && isNaN(valor)) {
        const dados = await buscarLista(0, 1, "", "", valor);

        if (dados && dados.content && dados.content.length > 0) {
            digimon = await buscarDigimon(dados.content[0].id);
        }
    }

    return digimon;
}

function pegarTexto(lista, campo) {
    if (!lista || lista.length === 0) {
        return "Desconhecido";
    }

    return lista.map(item => item[campo]).join(", ");
}

function pegarImagem(digimon) {
    if (digimon.images && digimon.images.length > 0) {
        return digimon.images[0].href;
    }

    return "asserts/images/images.jpg";
}

function pegarDescricao(digimon) {
    if (!digimon.descriptions || digimon.descriptions.length === 0) {
        return "Sem descrição disponível.";
    }

    let descricao = digimon.descriptions.find(item => item.language === "en_us");

    if (!descricao) {
        descricao = digimon.descriptions[0];
    }

    return descricao.description;
}
