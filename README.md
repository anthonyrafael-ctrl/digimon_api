# digimon_api
Projeto de design web - **Allyciana DigiAnalyzer**

Site que consome a [Digi API](https://digi-api.com/) para mostrar informações sobre Digimons.

## Funcionalidades

- Lista de Digimons com paginação (botões Anterior e Próximo)
- Ordenação por nome, ID, nível e release
- Filtros por nível, atributo e tipo
- Pesquisa por nome ou ID, com mensagem quando nada é encontrado
- Digimon do dia e botão "Me surpreenda" (Digimon aleatório)
- Página de detalhes com nome, ID, imagem, descrição, tipo, áreas, nível, atributo, release e habilidades
- Navegação entre Digimons na página de detalhes sem recarregar a página
- Indicador de carregamento e mensagens de erro
- Layout responsivo para computador, tablet e celular

## Estrutura

```
digi_analyzer/src/
├── index.html        (página inicial com lista, pesquisa e filtros)
├── detalhes.html     (cartão de apresentação do Digimon)
├── css/style.css
├── css/detalhes.css
├── js/api.js         (requisições com fetch para a Digi API)
├── js/interacao.js   (funções da página inicial)
├── js/detalhes.js    (funções da página de detalhes)
└── asserts/
```

## Como executar

Abra a pasta do projeto no VS Code e rode o `digi_analyzer/src/index.html` com a extensão Live Server.

## Observações

- Os filtros de nível e atributo são feitos pela própria API e valem para todos os Digimons.
- O filtro de tipo e as ordenações são aplicados nos Digimons da página atual.

## Integrantes do grupo

- Anthony Rafael F. da Silva
- Rafael Araújo Brito
- Ytalo Kauâ Diniz da Silva
- Wesley Albert
