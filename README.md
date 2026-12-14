# xande.dev · Portfólio

Portfólio de **Alexandre Rodrigues Costa**: desenvolvedor de jogos, concept artist e engenheiro de software.

Site estático (HTML, CSS e JavaScript puros, sem build):

- Visual **neobrutalista elegante com cara de quadrinho**: papel quase branco (#FAFAF8), nanquim (#151515), cinzas #DBDBD8 / #777775 e o roxo da baleia como destaque; tipografia Geist fina e grande; linhas de grade visíveis; painéis com borda preta, sombra chapada e legendas em caixa.
- **Abertura curta** na primeira visita da sessão (pode ser pulada).
- **Habilidades**, **trajetória** (linha do tempo com datas, navegável com ↑ ↓), **jogo em destaque** (BlueBell), **projetos**, **galeria** com lightbox e **contato**.
- **PT / EN**: textos em inglês ficam no atributo `data-en` de cada elemento.
- Código Konami (↑↑↓↓←→←→BA) chama a baleia, que voa numa direção sorteada. 🐋
- **Responsivo e acessível**: testado de 320px (celular pequeno) a 3840px (4K), em pé e deitado; navegação por teclado, foco visível, textos alternativos, respeito a "reduzir movimento" e ao modo de alto contraste.

## Estrutura

```
index.html        conteúdo (PT no HTML, EN em data-en)
style.css         visual
script.js         idioma, linha do tempo, sprites, galeria
assets/bluebell/  capa, logo e sprite sheet do Joshua (5 quadros × frente/lado/costas)
assets/art/       ilustrações (versão cheia e -thumb)
```

## Foto

O início carrega a foto do perfil do GitHub (`github.com/xandoqa.png`). Se ela não carregar, usa `assets/foto.webp`. Trocou a foto do GitHub, o site acompanha.

## Cache

Ao mudar `style.css` ou `script.js`, aumente o `?v=` nos links do `index.html` para o navegador baixar a versão nova.

## Como editar

- **Novo projeto**: copie um `<article class="panel level">` em `#projetos`.
- **Novo item na trajetória**: copie um `<li class="t-item">` em `#timeline` (use `class="t-item now"` e a etiqueta `Atual` para o que está em andamento).
- **Nova arte**: coloque a imagem em `assets/art/` e adicione um item no array `art` em `script.js`.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar

Hospedado no GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.
