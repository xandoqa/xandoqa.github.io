# xande.dev · Portfólio

Portfólio de **Alexandre Rodrigues Costa**: desenvolvedor de jogos, concept artist e engenheiro de software.

Site estático (HTML, CSS e JavaScript puros, sem build):

- Visual de **quadrinho minimalista**: papel branco, traço preto, painéis e balão de fala.
- **Abertura curta** na primeira visita da sessão (pode ser pulada).
- **Habilidades**, **trajetória** (linha do tempo com datas, navegável com ↑ ↓), **jogo em destaque** (BlueBell), **projetos**, **galeria** com lightbox e **contato**.
- **Console** (`~` ou botão no canto): `help`, `sobre`, `ir <seção>`, `bluebell`, `lang en`, `baleia` (ou `baleia direita|esquerda|cima|baixo`)…
- **PT / EN**: textos em inglês ficam no atributo `data-en` de cada elemento.
- Código Konami chama a baleia. 🐋
- **Responsivo e acessível**: testado de 320px (celular pequeno) a 3840px (4K), em pé e deitado; navegação por teclado, foco visível, textos alternativos, respeito a "reduzir movimento" e ao modo de alto contraste.

## Estrutura

```
index.html        conteúdo (PT no HTML, EN em data-en)
style.css         visual
script.js         idioma, sprites, galeria, console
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
