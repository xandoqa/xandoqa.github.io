# xande.dev · Portfólio

Portfólio de **Alexandre Rodrigues Costa**: desenvolvedor de jogos, concept artist e engenheiro de software.

Site estático (HTML, CSS e JavaScript puros, sem build):

- Visual de **quadrinho minimalista**: papel branco, traço preto, painéis e balão de fala.
- **Abertura curta** na primeira visita da sessão (pode ser pulada).
- **Página de quadrinho** no topo: capa de BlueBell, o Joshua andando (sprites reais do jogo) e a baleia.
- **Habilidades**, **trajetória**, **jogo em destaque** (BlueBell), **projetos**, **galeria** com lightbox e **contato**.
- **Console** (`~` ou botão no canto): `help`, `sobre`, `ir <seção>`, `bluebell`, `lang en`, `baleia`…
- **PT / EN**: textos em inglês ficam no atributo `data-en` de cada elemento.
- Código Konami chama a baleia. 🐋

## Estrutura

```
index.html        conteúdo (PT no HTML, EN em data-en)
style.css         visual
script.js         idioma, sprites, galeria, console
assets/bluebell/  capa, logo e sprite sheet do Joshua (5 quadros × frente/lado/costas)
assets/art/       ilustrações (versão cheia e -thumb)
```

## Como editar

- **Novo projeto**: copie um `<article class="panel level">` em `#projetos`.
- **Nova missão**: copie um `<li class="quest">` em `#trajetoria` (`class="panel quest active"` para “em andamento”).
- **Nova arte**: coloque a imagem em `assets/art/` e adicione um item no array `art` em `script.js`.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## Publicar

Hospedado no GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*.
